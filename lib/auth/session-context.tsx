import {createContext} from "react";
import {Session} from "better-auth";

export const SessionContext = createContext<Session | null>(null);