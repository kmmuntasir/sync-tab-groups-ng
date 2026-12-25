// File System Access operations for the folder sync backend
import {getFolderHandle} from '../share/folderHandle'

const PREFIX = "sync-tab-groups-";
const fileName = profile => PREFIX + encodeURIComponent(profile) + ".json";

async function dir() {
  const handle = await getFolderHandle();
  if (!handle) throw new Error("No folder chosen: choose one in Preferences > Sync");
  if (await handle.queryPermission({mode: "readwrite"}) !== "granted") {
    throw new Error("Access to the folder must be allowed again in Preferences > Sync");
  }
  return handle;
}

async function readJson(fileHandle) {
  return JSON.parse(await (await fileHandle.getFile()).text());
}

export async function folderState() {
  const handle = await getFolderHandle();
  return handle ? handle.queryPermission({mode: "readwrite"}) : "none";
}

export async function folderList() {
  const result = [];
  for await (const [name, entry] of (await dir()).entries()) {
    if (entry.kind !== "file" || !name.startsWith(PREFIX) || !name.endsWith(".json")) continue;
    try {
      const s = await readJson(entry);
      result.push({profile: s.profile,
        device: s.device,
        updatedAt: s.updatedAt});
    } catch (e) {
      // Not a profile file, or being written by another tool
    }
  }
  return result;
}

export async function folderRead(profile) {
  try {
    return await readJson(await (await dir()).getFileHandle(fileName(profile)));
  } catch (e) {
    if (e.name === "NotFoundError") return null;
    throw e;
  }
}

export async function folderWrite(snapshot) {
  // createWritable writes to a temporary file, swapped in on close()
  const file = await (await dir()).getFileHandle(fileName(snapshot.profile), {create: true});
  const writable = await file.createWritable();
  await writable.write(JSON.stringify(snapshot, null, 1));
  await writable.close();
}

export async function folderRemove(profile) {
  try {
    await (await dir()).removeEntry(fileName(profile));
  } catch (e) {
    if (e.name !== "NotFoundError") throw e;
  }
}
