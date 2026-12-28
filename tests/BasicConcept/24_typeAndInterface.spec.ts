/**
 * 24 | type and interface
 * ------------------------------------------------------------------------
 * ABOUT
 *   Both describe the shape of an object, so mistakes are caught while typing.
 *     interface   objects; can be extended
 *     type        anything: objects, unions, tuples
 *
 * WHAT THE TESTS DO
 *   - Build test data that follows an interface, with an optional field.
 *   - Extend an interface.
 *   - Describe an API response.
 *
 * KEY CONCEPTS
 *   interface, extends, type, optional ?, ??, readonly
 *
 * RUN IT
 *   npx playwright test tests/BasicConcept/24_typeAndInterface.spec.ts
 */

import { test, expect } from '@playwright/test';

interface Person {
  readonly id: number;
  name: string;
  city?: string; // optional
}

interface Employee extends Person {
  department: string;
}

type Todo = { userId: number; id: number; title: string; completed: boolean };

test('optional field and ?? default', () => {
  const person: Person = { id: 1, name: 'Asha' };

  expect(person.city ?? 'not given').toBe('not given');
});

test('extended interface has all the fields', () => {
  const employee: Employee = { id: 2, name: 'Ravi', department: 'QA' };

  // @ts-expect-error id is readonly (a compile-time check only)
  employee.id = 3;

  expect(employee.department).toBe('QA');
});

test('type an API response', async ({ request }) => {
  const response = await request.get('https://jsonplaceholder.typicode.com/todos/1');
  const todo: Todo = await response.json();

  // the type is a promise we make; the assertions check the real data
  expect(todo).toEqual({
    userId: expect.any(Number),
    id: 1,
    title: expect.any(String),
    completed: expect.any(Boolean),
  });
});
