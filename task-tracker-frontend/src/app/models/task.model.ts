// This is the "shape" of a Task object throughout the whole app.
// In Angular (and TypeScript generally), defining an interface like this
// gives you type safety: the compiler will yell at you if you try to use
// a Task without an id, or misspell a property name.
//
// The `_id` field matches what MongoDB automatically generates for every
// document (it's Mongo's version of a primary key).
export interface Task {
  _id?: string;       // optional because a brand-new task won't have one yet
  title: string;
  description?: string;
  completed: boolean;
  createdAt?: string;
}
