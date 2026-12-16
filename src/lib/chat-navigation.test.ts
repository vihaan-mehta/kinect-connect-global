import { test } from "node:test";
import assert from "node:assert/strict";
import { chatSearchSchema, selectActiveChat } from "./chat-navigation";

test("a notification's requested conversation opens instead of the first team chat", () => {
  assert.equal(selectActiveChat([{ id: "team" }, { id: "mentor-pair" }], "mentor-pair", "team"), "mentor-pair");
});
test("a URL cannot select a conversation outside the user's channel list", () => {
  assert.equal(selectActiveChat([{ id: "team" }], "another-team-private-chat", null), "team");
});
test("the chat URL preserves a valid conversation ID and ignores malformed IDs", () => {
  const threadId = "692b5e88-fba2-4f36-8f08-6b6b9c6c8e14";
  assert.equal(chatSearchSchema.parse({ threadId }).threadId, threadId);
  assert.equal(chatSearchSchema.parse({ threadId: "invalid" }).threadId, undefined);
});