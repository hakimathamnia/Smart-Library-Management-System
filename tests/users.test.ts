import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { LibraryError, Student, Teacher, User, UserFactory } from "../src/index";

beforeEach(() => UserFactory.resetCounter());

test("the factory creates a Student with the student rules", () => {
  const user = UserFactory.createUser("student", "Amina", "amina@school.dz");
  assert.ok(user instanceof Student);
  assert.ok(user instanceof User);
  assert.equal(user.getMaxBooks(), 3);
  assert.equal(user.getLoanDays(), 14);
  assert.equal(user.id, "S-001");
});

test("the factory creates a Teacher with the teacher rules", () => {
  const user = UserFactory.createUser("teacher", "Karim", "karim@school.dz");
  assert.ok(user instanceof Teacher);
  assert.equal(user.getMaxBooks(), 10);
  assert.equal(user.getLoanDays(), 30);
  assert.equal(user.id, "T-001");
});

test("the factory refuses an empty name and an unknown type", () => {
  assert.throws(() => UserFactory.createUser("student", "  ", "x@y.dz"), LibraryError);
  // @ts-expect-error: an invalid type on purpose
  assert.throws(() => UserFactory.createUser("admin", "Bob", "bob@y.dz"), /Unknown user type/);
});

test("getNotifications returns a copy", () => {
  const user = UserFactory.createUser("student", "Amina", "amina@school.dz");
  user.update({ bookTitle: "Clean Code", dueDate: new Date("2026-12-15"), daysLate: 2 });
  user.getNotifications().push("hacked");
  assert.equal(user.getNotifications().length, 1);
});
