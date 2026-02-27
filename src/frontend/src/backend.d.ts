import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type TagId = bigint;
export interface Tag {
    id: TagId;
    name: string;
    color: string;
}
export type Time = bigint;
export interface Settings {
    theme: string;
    defaultNotebookId?: NotebookId;
    fontSize: bigint;
}
export type NotebookId = bigint;
export type NoteId = bigint;
export interface UserData {
    noteIdCounter: bigint;
    tags: Array<Tag>;
    notebooks: Array<Notebook>;
    tagIdCounter: bigint;
    settings: Settings;
    notes: Array<Note>;
    notebookIdCounter: bigint;
}
export interface Notebook {
    id: NotebookId;
    name: string;
    createdAt: Time;
    color: string;
}
export interface Note {
    id: NoteId;
    title: string;
    isDeleted: boolean;
    content: string;
    createdAt: Time;
    color: string;
    tags: Array<TagId>;
    wordCountGoal?: bigint;
    isFavorite: boolean;
    updatedAt: Time;
    notebookId: NotebookId;
    isPinned: boolean;
}
export interface backendInterface {
    clearAllUserData(): Promise<void>;
    getData(): Promise<UserData>;
    initUser(): Promise<void>;
    syncData(data: UserData): Promise<void>;
}
