import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { PushNotificationModal } from '../../src/components/PushNotificationModal';

jest.mock('../../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: { id: 'student' } }) }));
jest.mock('../../src/services/pushNotifications', () => ({ subscribeToPushNotifications: jest.fn() }));
jest.mock('../../src/lib/supabase', () => ({ supabase: {} }));

test('swipes postpone the prompt and dismissing it retains the cooldown', () => {
  jest.useFakeTimers();
  const notification = Object.getOwnPropertyDescriptor(window, 'Notification');
  const worker = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
  Object.defineProperty(window, 'Notification', { configurable: true, value: { permission: 'default' } });
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: {} });
  const advance = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
  try {
    const view = render(<PushNotificationModal />);
    advance(7000);
    fireEvent.pointerDown(document.body);
    advance(7000);
    expect(screen.queryByText('Maybe Later')).toBeNull();
    advance(1000);
    fireEvent.click(screen.getByText('Maybe Later'));
    advance(20000);
    expect(screen.queryByText('Maybe Later')).toBeNull();
    view.unmount();
  } finally {
    if (notification) Object.defineProperty(window, 'Notification', notification);
    else Reflect.deleteProperty(window, 'Notification');
    if (worker) Object.defineProperty(navigator, 'serviceWorker', worker);
    else Reflect.deleteProperty(navigator, 'serviceWorker');
    localStorage.removeItem('othrhalff_push_prompt_cooldown');
    jest.useRealTimers();
  }
});
