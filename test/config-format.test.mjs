import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');

test('metadata advertises GNOME 46 and 47', () => {
  const metadata = JSON.parse(fs.readFileSync(path.join(root, 'metadata.json'), 'utf8'));
  assert.equal(metadata.uuid, 'pocketfolders@akilesh.local');
  assert.deepEqual(metadata['shell-version'], ['46', '47']);
});

test('schema contains every runtime setting key', () => {
  const schema = fs.readFileSync(path.join(root, 'schemas/org.gnome.shell.extensions.pocketfolders.gschema.xml'), 'utf8');
  for (const key of ['theme', 'folder-size', 'icon-size', 'grid-columns', 'popup-width', 'popup-height', 'corner-radius', 'transparency', 'shadow-intensity', 'animation-speed', 'snap-to-grid', 'grid-size'])
    assert.match(schema, new RegExp(`name="${key}"`));
});

test('source modules are present', () => {
  for (const file of ['folderManager.js', 'folderModel.js', 'folderWidget.js', 'folderPopup.js', 'desktopParser.js', 'launcher.js', 'storage.js'])
    assert.ok(fs.existsSync(path.join(root, 'src', file)), file);
});
