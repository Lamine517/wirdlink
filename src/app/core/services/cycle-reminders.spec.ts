import { TestBed } from '@angular/core/testing';
import { CycleReminders } from './cycle-reminders';

describe('Cycle reminders choice', () => {
  beforeEach(() => localStorage.removeItem('wirdlink.reminder.off'));
  afterEach(() => localStorage.removeItem('wirdlink.reminder.off'));

  it('stays off after reopening the app, and can be turned on again', () => {
    const reminders = TestBed.inject(CycleReminders);
    expect(reminders.enabled()).toBeTrue();
    reminders.setEnabled(false);
    const reopened = TestBed.runInInjectionContext(() => new CycleReminders());
    expect(reopened.enabled()).toBeFalse();
    reopened.setEnabled(true);
    expect(TestBed.runInInjectionContext(() => new CycleReminders()).enabled()).toBeTrue();
  });

  it('sends no notification once turned off', () => {
    const notification = jasmine.createSpy('Notification');
    Object.assign(notification, { permission: 'granted' });
    const original = window.Notification;
    Object.defineProperty(window, 'Notification', { value: notification, configurable: true });
    localStorage.removeItem('wirdlink.reminder.notified');
    try {
      const reminders = TestBed.runInInjectionContext(() => new CycleReminders());
      reminders.setEnabled(false);
      reminders.notify(['Al Fatiha']);
      expect(notification).not.toHaveBeenCalled();
      reminders.setEnabled(true);
      reminders.notify(['Al Fatiha']);
      expect(notification).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(window, 'Notification', { value: original, configurable: true });
      localStorage.removeItem('wirdlink.reminder.notified');
    }
  });
});
