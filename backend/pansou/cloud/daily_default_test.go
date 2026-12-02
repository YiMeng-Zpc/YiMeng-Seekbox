package cloud

import (
	"testing"
	"time"

	bolt "go.etcd.io/bbolt"
)

func TestDailyCheckDefaultsAndStoredPreferences(t *testing.T) {
	dir := t.TempDir()
	s, err := openStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	fresh, err := s.read("new-user")
	if err != nil || !fresh.Center.Config.DailyEnabled || fresh.Center.Config.ReportingEnabled || fresh.Center.Config.EnabledSince <= 0 {
		t.Fatalf("invalid fresh defaults: %+v %v", fresh.Center.Config, err)
	}
	// A pre-existing owner explicitly disabled the setting in the old version.
	err = s.db.Update(func(tx *bolt.Tx) error {
		return tx.Bucket(usersBucket).Put([]byte("existing-user"), []byte(`{"center":{"config":{"daily_enabled":false,"reporting_enabled":false,"enabled_since":0}}}`))
	})
	if err != nil {
		t.Fatal(err)
	}
	existing, err := s.read("existing-user")
	if err != nil || existing.Center.Config.DailyEnabled {
		t.Fatalf("existing preference changed: %+v %v", existing.Center.Config, err)
	}
	// A user can disable before connecting an account; persisting that choice
	// must override the default even after closing and reopening the database.
	if err = s.update("new-user", func(state *userState) error { state.Center.Config.DailyEnabled = false; return nil }); err != nil {
		t.Fatal(err)
	}
	if err = s.db.Close(); err != nil {
		t.Fatal(err)
	}
	s, err = openStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	defer s.db.Close()
	for _, owner := range []string{"new-user", "existing-user"} {
		state, e := s.read(owner)
		if e != nil || state.Center.Config.DailyEnabled {
			t.Fatalf("disabled preference lost for %s: %+v %v", owner, state.Center.Config, e)
		}
	}
	another, err := s.read("another-user")
	if err != nil || !another.Center.Config.DailyEnabled {
		t.Fatalf("new owner not enabled: %+v %v", another.Center.Config, err)
	}
}

func TestNewAccountDefaultSchedulesNextMidnightOnce(t *testing.T) {
	s, _, account := functionService(t)
	state, err := s.store.read("owner")
	if err != nil || !state.Center.Config.DailyEnabled {
		t.Fatalf("default disabled: %+v %v", state.Center.Config, err)
	}
	s.scheduleFunctions(time.Now())
	state, _ = s.store.read("owner")
	if len(state.Checks) != 0 {
		t.Fatal("new account checked immediately")
	}
	next := midnight(time.Now()).AddDate(0, 0, 1).Add(time.Second)
	s.scheduleFunctions(next)
	s.scheduleFunctions(next.Add(time.Second))
	state, err = s.store.read("owner")
	if err != nil || len(state.Checks) != 1 || state.Center.LastSlots[account.ID] != midnight(next).UnixMilli() {
		t.Fatalf("daily scheduling failed: %+v %v", state.Center.LastSlots, err)
	}
}
