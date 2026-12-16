import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { createGzip } from 'node:zlib';

const root = path.resolve(process.argv[2] ?? 'build');
const port = Number(process.argv[3] ?? 4322);
const types = {
	'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
	'.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
	'.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.woff2': 'font/woff2',
	'.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};

async function file(candidate) {
	try {
		const info = await stat(candidate);
		return info.isFile() ? { candidate, info } : undefined;
	} catch {
		return undefined;
	}
}

createServer(async (request, response) => {
	const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
	const target = path.join(root, pathname);
	if (!target.startsWith(root)) return response.writeHead(403).end();

	// Like the Cloud Storage bucket in production: a folder without its trailing slash redirects to its index.html.
	if (!pathname.endsWith('/') && (await file(path.join(target, 'index.html')))) {
		return response.writeHead(301, { location: `${pathname}/index.html` }).end();
	}
	const found = (await file(target)) ?? (await file(path.join(target, 'index.html'))) ?? (await file(`${target}.html`));
	if (!found) {
		response.writeHead(404, { 'content-type': types['.html'] });
		return createReadStream(path.join(root, '404.html')).pipe(response);
	}
	const { candidate, info } = found;
	const type = types[path.extname(candidate)] ?? 'application/octet-stream';
	const range = request.headers.range?.match(/bytes=(\d*)-(\d*)/);
	if (range) {
		const start = range[1] ? Number(range[1]) : 0;
		const end = range[2] ? Number(range[2]) : info.size - 1;
		response.writeHead(206, { 'content-type': type, 'content-range': `bytes ${start}-${end}/${info.size}`, 'accept-ranges': 'bytes', 'content-length': end - start + 1 });
		return createReadStream(candidate, { start, end }).pipe(response);
	}
	const compressible = /^(text\/|application\/(json|xml)|image\/svg)/.test(type);
	if (compressible && /\bgzip\b/.test(String(request.headers['accept-encoding']))) {
		response.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip', vary: 'accept-encoding' });
		if (request.method === 'HEAD') return response.end();
		return createReadStream(candidate).pipe(createGzip()).pipe(response);
	}
	response.writeHead(200, { 'content-type': type, 'content-length': info.size, 'accept-ranges': 'bytes' });
	if (request.method === 'HEAD') return response.end();
	createReadStream(candidate).pipe(response);
}).listen(port, () => console.log(`Serving ${root} on http://localhost:${port}`));
