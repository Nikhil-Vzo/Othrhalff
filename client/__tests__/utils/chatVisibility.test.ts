import { chatVisibility } from '../../src/utils/chatVisibility';

const merged = { merged_from_id: 'retired', merged_message_ids: ['old', 'hidden-old'] };
beforeEach(() => localStorage.clear());

test('merging does not reveal messages hidden in either thread', () => {
  localStorage.setItem('deleted_messages_retired', '["hidden-old"]');
  localStorage.setItem('deleted_messages_current', '["hidden-current"]');
  const history = chatVisibility('current', merged);
  expect(history.visible('hidden-current', 50)).toBe(false);
  expect(history.visible('hidden-old', 50)).toBe(false);
  expect(history.visible('old', 50)).toBe(true);
  expect(history.visible('current', 50)).toBe(true);
});

test.each(['current', 'retired'])('clearing %s before the merge only affects its own history', source => {
  localStorage.setItem('cleared_chat_' + source, '100');
  const history = chatVisibility('current', merged);
  expect(history.visible('old', 80)).toBe(source !== 'retired');
  expect(history.visible('current', 80)).toBe(source !== 'current');
  expect(history.visible('later', 120)).toBe(true);
});

test('normal chats retain local visibility settings', () => {
  localStorage.setItem('cleared_chat_current', '100');
  expect(chatVisibility('current').visible('first', 100)).toBe(false);
});

test('offline reopen applies the retired chat settings before the network returns', () => {
  localStorage.setItem('otherhalf_merge_current', JSON.stringify(merged));
  localStorage.setItem('deleted_messages_retired', '["old"]');
  expect(chatVisibility('current').visible('old', 80)).toBe(false);
});
