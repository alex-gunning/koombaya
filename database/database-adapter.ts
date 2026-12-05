import { LevelBlockstore } from "blockstore-level";
import { LevelDatastore } from "datastore-level";
import { createHelia } from "helia";
import { Libp2pOptions } from "../config/libp2p";
import { createOrbitDB, EventsDatabase, OrbitDB } from "@orbitdb/core";
import { OPERATION } from "../operations/operations";
import type { HeliaWithLibp2p, DefaultLibp2pServices } from "@helia/libp2p";
import type { GossipSub } from "@libp2p/gossipsub";
import type { Identify } from "@libp2p/identify";

type Libp2pServices = DefaultLibp2pServices & { identify: Identify; pubsub: GossipSub };
type Ipfs = HeliaWithLibp2p<Libp2pServices>;

export interface Database {
  init: () => Promise<void>;
  saveOperation: (operation: OPERATION) => Promise<void>;
  loadAll: () => Promise<OPERATION[]>;
  shutdown: () => Promise<void>;
}

export const DB = (): Database => {
  let db: EventsDatabase;
  let isInitialised = false;
  let orbitdb: OrbitDB<Libp2pServices>;
  let ipfs: Ipfs;
  return {
    init: async () => {
      const blockstore = new LevelBlockstore("./data/ipfs/blocks");
      const datastore = new LevelDatastore("./data/ipfs/data");
      ipfs = createHelia({libp2p: Libp2pOptions, blockstore, datastore,});
      await ipfs.start();
      orbitdb = await createOrbitDB({ipfs, id: "koombaya", directory: `./data/orbitdb`});
      db = (await orbitdb.open("living-tree")) as EventsDatabase;
      isInitialised = true;
    },
    saveOperation: async (operation: OPERATION) => {
      if (!isInitialised) {
        throw Error(`Cannot save without first running db.init()`);
      }
      await db.add(operation);
    },
    loadAll: async () => {
      if (!isInitialised) {
        throw Error(`Cannot load without first running db.init()`);
      }
      return ((await db.all()) as { value: OPERATION }[]).map((item) => item.value);
    },
    shutdown: async () => {
      await db.close()
      await orbitdb.stop()
      await ipfs.stop()
    }
  };
};
