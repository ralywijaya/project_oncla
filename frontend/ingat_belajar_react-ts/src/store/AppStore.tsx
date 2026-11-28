import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { seedAssignments, seedClasses, seedPrefs, seedProfile } from "../data/seed";
import { CLASS_TONES, type Assignment, type Attachment, type Classroom, type Prefs, type Profile } from "../data/types";
import { genCode, uid } from "../lib/id";

interface CoreState {
  classes: Classroom[];
  assignments: Assignment[];
}

interface State extends CoreState {
  profile: Profile;
  prefs: Prefs;
}

type CoreAction =
  | { type: "class/add"; name: string; description: string }
  | { type: "class/update"; id: string; name: string; description: string }
  | { type: "class/delete"; ids: string[] }
  | { type: "class/newCode"; id: string }
  | { type: "class/addStudent"; classId: string; name: string }
  | { type: "class/removeStudent"; classId: string; studentId: string }
  | { type: "assignment/add"; title: string; instructions: string; attachments: Attachment[]; deadline: string; classIds: string[] }
  | { type: "assignment/delete"; id: string }
  | { type: "submission/grade"; assignmentId: string; classId: string; studentId: string; score: number; feedback: string };

function coreReducer(state: CoreState, action: CoreAction): CoreState {
  switch (action.type) {
    case "class/add": {
      const c: Classroom = {
        id: uid(), name: action.name, description: action.description, code: genCode(),
        tone: CLASS_TONES[state.classes.length % CLASS_TONES.length], students: [],
      };
      return { ...state, classes: [...state.classes, c] };
    }
    case "class/update":
      return {
        ...state,
        classes: state.classes.map((c) => (c.id === action.id ? { ...c, name: action.name, description: action.description } : c)),
      };
    case "class/delete":
      return {
        classes: state.classes.filter((c) => !action.ids.includes(c.id)),
        assignments: state.assignments
          .map((a) => ({
            ...a,
            classIds: a.classIds.filter((id) => !action.ids.includes(id)),
            submissions: a.submissions.filter((s) => !action.ids.includes(s.classId)),
          }))
          .filter((a) => a.classIds.length > 0),
      };
    case "class/newCode":
      return { ...state, classes: state.classes.map((c) => (c.id === action.id ? { ...c, code: genCode() } : c)) };
    case "class/addStudent": {
      const studentId = uid();
      return {
        classes: state.classes.map((c) =>
          c.id === action.classId ? { ...c, students: [...c.students, { id: studentId, name: action.name }] } : c
        ),
        assignments: state.assignments.map((a) =>
          a.classIds.includes(action.classId)
            ? { ...a, submissions: [...a.submissions, { studentId, classId: action.classId, status: "belum" as const }] }
            : a
        ),
      };
    }
    case "class/removeStudent":
      return {
        classes: state.classes.map((c) =>
          c.id === action.classId ? { ...c, students: c.students.filter((s) => s.id !== action.studentId) } : c
        ),
        assignments: state.assignments.map((a) => ({
          ...a,
          submissions: a.submissions.filter((s) => s.studentId !== action.studentId),
        })),
      };
    case "assignment/add": {
      const submissions = state.classes
        .filter((c) => action.classIds.includes(c.id))
        .flatMap((c) => c.students.map((s) => ({ studentId: s.id, classId: c.id, status: "belum" as const })));
      const a: Assignment = {
        id: uid(), title: action.title, instructions: action.instructions, attachments: action.attachments,
        deadline: action.deadline, classIds: action.classIds, submissions,
      };
      return { ...state, assignments: [a, ...state.assignments] };
    }
    case "assignment/delete":
      return { ...state, assignments: state.assignments.filter((a) => a.id !== action.id) };
    case "submission/grade":
      return {
        ...state,
        assignments: state.assignments.map((a) =>
          a.id !== action.assignmentId
            ? a
            : {
                ...a,
                submissions: a.submissions.map((s) =>
                  s.studentId === action.studentId && s.classId === action.classId
                    ? { ...s, status: "dinilai" as const, score: action.score, feedback: action.feedback }
                    : s
                ),
              }
        ),
      };
  }
}

export type Action =
  | CoreAction
  | { type: "profile/update"; profile: Profile }
  | { type: "prefs/set"; key: keyof Prefs; value: boolean };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "profile/update":
      return { ...state, profile: action.profile };
    case "prefs/set":
      return { ...state, prefs: { ...state.prefs, [action.key]: action.value } };
    default:
      return { ...state, ...coreReducer(state, action) };
  }
}

interface StoreValue {
  state: State;
  dispatch: Dispatch<Action>;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { classes: seedClasses, assignments: seedAssignments, profile: seedProfile, prefs: seedPrefs });
  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore harus dipakai di dalam <StoreProvider>");
  return ctx;
}
