import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { Router } from '../src/router.js'
import { Ports } from '../src/ports.js'

test('sends commands once connected', async (t) => {
	const server = net.createServer().listen(0, '127.0.0.1')
	await once(server, 'listening')
	const connected = Promise.withResolvers()
	const device = new Router(
		{ host: '127.0.0.1', port: server.address().port },
		{ onStatus: (status) => status === 'ok' && connected.resolve(), onLog: () => {} },
	)
	t.after(() => {
		device.destroy()
		server.close()
	})
	const [socket] = await once(server, 'connection')
	let received = ''
	const done = Promise.withResolvers()
	const expected = 'A1>D2On\r\nO D2=-3\r\n'
	socket.on('data', (data) => (received += data).length >= expected.length && done.resolve())
	await connected.promise
	device.connect('A1', 'D2', true)
	device.setOutputLevel('D2', -3)
	await done.promise
	assert.equal(received, expected)
})

test('locks can be toggled', () => {
	const ports = new Ports()
	ports.setLock('D1', 't')
	assert.equal(ports.isLocked('D1'), true)
	assert.equal(ports.getVariables().values.lock_state_D1, 1)
	ports.setLock('D1', 't')
	assert.equal(ports.isLocked('D1'), false)
})
