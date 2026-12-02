package cloud

import "testing"

// Simulate the timer becoming due while the real worker handles a changed share.
func TestAutomaticSubscriptionSavesNewFilesOnly(t *testing.T) {
	p := newServiceFakeProvider()
	first := serviceFile("episode-1", "01.mp4")
	p.setEntries(first)
	s := serviceStart(t, p)
	a := serviceConnect(t, s, "alice", "test-cookie")
	sub, initial, err := s.Subscribe("alice", serviceRequest(a, "automatic-increment"), 15)
	if err != nil {
		t.Fatal(err)
	}
	if job := serviceWaitJob(t, s, "alice", initial.ID); job.Status != "succeeded" || job.Saved != 1 {
		t.Fatalf("initial transfer: %+v", job)
	}
	second := serviceFile("episode-2", "02.mp4")
	p.setEntries(first, second)
	if err := s.store.update("alice", func(state *userState) error {
		plan := state.Subscriptions[sub.ID]
		plan.NextCheckAt = now() - 1
		state.Subscriptions[sub.ID] = plan
		return nil
	}); err != nil {
		t.Fatal(err)
	}
	// Wake the worker as its normal timer does; do not call the manual-check API.
	s.notify()
	var incremental Job
	serviceWait(t, func() bool {
		jobs, err := s.Jobs("alice")
		if err != nil {
			t.Fatal(err)
		}
		for _, job := range jobs {
			if job.SubscriptionID == sub.ID && job.ID != initial.ID && !active(job.Status) {
				incremental = job
				return true
			}
		}
		return false
	})
	if incremental.Status != "succeeded" || incremental.Saved != 1 || incremental.Skipped != 1 || incremental.Total != 2 {
		t.Fatalf("automatic incremental transfer: %+v", incremental)
	}
	calls := p.savedCalls()
	if len(calls) != 2 || calls[0].Path != "01.mp4" || calls[1].Path != "02.mp4" {
		t.Fatalf("expected each source file to be saved once: %+v", calls)
	}
}
