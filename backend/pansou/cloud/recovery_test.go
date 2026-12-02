package cloud

import (
	"context"
	"errors"
	"testing"
)

func TestRecoveryKeepsOriginalJournalAndPausesChangedDestination(t *testing.T) {
	p := newServiceFakeProvider()
	s := serviceStart(t, p)
	a := serviceConnect(t, s, "alice", "test-cookie")
	req := serviceRequest(a, "initial-recovery")
	sub, initial, err := s.Subscribe("alice", req, 15)
	if err != nil {
		t.Fatal(err)
	}
	if job := serviceWaitJob(t, s, "alice", initial.ID); job.Status != "succeeded" || job.Saved != 1 {
		t.Fatalf("initial %+v", job)
	}
	folder, err := p.CreateFolder(context.Background(), Credentials{"cookie": "test-cookie"}, "0", "新目录")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.ChangeSubscriptionDestination(context.Background(), "bob", sub.ID, folder.ID, "/新目录"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-user change: %v", err)
	}
	if _, err := s.ChangeSubscriptionDestination(context.Background(), "alice", sub.ID, folder.ID, "/不存在"); err == nil {
		t.Fatal("accepted wrong destination path")
	}
	changed, err := s.ChangeSubscriptionDestination(context.Background(), "alice", sub.ID, folder.ID, "/新目录")
	if err != nil {
		t.Fatal(err)
	}
	if changed.Enabled || changed.Status != "paused" || changed.DestinationID != folder.ID || changed.Transferred != 0 {
		t.Fatalf("changed %+v", changed)
	}
	if _, err := s.CheckSubscription("alice", sub.ID); err == nil {
		t.Fatal("paused plan can run")
	}
	// The original folder's confirmed mark remains effective after changing target.
	retry, err := s.Transfer("alice", serviceRequest(a, "retry-original"))
	if err != nil {
		t.Fatal(err)
	}
	if job := serviceWaitJob(t, s, "alice", retry.ID); job.Skipped != 1 || job.Saved != 0 {
		t.Fatalf("lost original journal %+v", job)
	}
}

func TestJobRecoveryRequiresOwnerAndFinishedFailure(t *testing.T) {
	p := newServiceFakeProvider()
	p.setSaveError(errors.New("结果未确认"))
	s := serviceStart(t, p)
	a := serviceConnect(t, s, "alice", "test-cookie")
	req := serviceRequest(a, "failed-request")
	job, err := s.Transfer("alice", req)
	if err != nil {
		t.Fatal(err)
	}
	if result := serviceWaitJob(t, s, "alice", job.ID); result.Status != "failed" {
		t.Fatalf("job %+v", result)
	}
	if _, err := s.JobRecovery("bob", job.ID); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-user read: %v", err)
	}
	got, err := s.JobRecovery("alice", job.ID)
	if err != nil {
		t.Fatal(err)
	}
	if got.ShareURL != req.ShareURL || got.AccountID != a.ID || got.RequestID != "" {
		t.Fatalf("recovery %+v", got)
	}
}

func TestRecoveryDestinationRespectsUpdateMaintenance(t *testing.T) {
	p := newServiceFakeProvider()
	s := serviceStart(t, p)
	a := serviceConnect(t, s, "alice", "test-cookie")
	sub, initial, err := s.Subscribe("alice", serviceRequest(a, "maintenance-recovery"), 15)
	if err != nil {
		t.Fatal(err)
	}
	serviceWaitJob(t, s, "alice", initial.ID)
	if err := s.PrepareUpdate(context.Background()); err != nil {
		t.Fatal(err)
	}
	defer s.ResumeUpdate()
	if _, err := s.ChangeSubscriptionDestination(context.Background(), "alice", sub.ID, "different", "/different"); !errors.Is(err, ErrMaintenance) {
		t.Fatalf("destination change accepted during update: %v", err)
	}
}
