import { createHelia } from 'helia'
import { createOrbitDB } from '@orbitdb/core'
import { LevelBlockstore } from 'blockstore-level'
import { Libp2pOptions } from './config/libp2p';
import { signMessage } from './living-tree/signMessage';
import { verifyMessage } from './living-tree/verifyMessage';

console.log("running");

// Create an IPFS instance.
const blockstore = new LevelBlockstore('./ipfs/blocks')
const ipfs = createHelia({ libp2p: Libp2pOptions, blockstore })
await ipfs.start()

const orbitdb = await createOrbitDB({ ipfs })

const db = await orbitdb.open('living-tree')

console.log('my-db address', db.address)


// Add some records to the db.
const signedMessage = await signMessage('hello world 1')
console.log(`Message is authentic? ${verifyMessage(signedMessage)}`)
await db.add(signedMessage);
await db.add('hello world 2')

// Print out the above records.
console.log(await db.all())

// Close your db and stop OrbitDB and IPFS.
await db.close()
await orbitdb.stop()
await ipfs.stop()
