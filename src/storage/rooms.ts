import type { Room } from '../types';
import { MAX_ROOMS } from './limits';
import { createId, read, update } from './store';

const KEY = 'lupanet:rooms';

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const findRoom = (rooms: Room[], name: string) => rooms.find((r) => sameName(r.name, name));

export function listRooms(): Promise<Room[]> {
  return read<Room[]>(KEY, []);
}

export async function saveRoom(room: Omit<Room, 'id'>): Promise<Room> {
  let saved: Room = { ...room, id: createId() };
  await update<Room[]>(KEY, [], (rooms) => {
    const existing = findRoom(rooms, room.name);
    if (existing) saved = { ...saved, id: existing.id };
    return [saved, ...rooms.filter((r) => r !== existing)].slice(0, MAX_ROOMS);
  });
  return saved;
}

export async function removeRoom(id: string): Promise<void> {
  await update<Room[]>(KEY, [], (rooms) => rooms.filter((r) => r.id !== id));
}
