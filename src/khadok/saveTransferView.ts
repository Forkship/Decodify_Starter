import { exportSaveArchive, importSaveArchive } from './saveArchive';
import { latestSaveBackup } from './saveTransaction';
import { lobbyStorage } from './lobbyState';
import { t } from './localization';
export function saveTransferView(onImported: () => void): HTMLFieldSetElement {
  const group = document.createElement('fieldset'),
    legend = document.createElement('legend');
  legend.textContent = t('saveTransfer');
  group.className='khadok-setting-card khadok-save-transfer';
  const help = document.createElement('p');
  help.textContent = t('saveTransferHelp');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const download = (text: string, name: string) => {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const exportButton = document.createElement('button');
  exportButton.type = 'button';
  exportButton.textContent = t('exportSave');
  exportButton.onclick = () => {
    try {
      const storage = lobbyStorage();
      if (!storage) throw Error();
      download(exportSaveArchive(storage), 'khadok-save.json');
      status.textContent = t('saveExported');
    } catch {
      status.textContent = t('saveTransferError');
    }
  };
  const label = document.createElement('label');
  label.textContent = t('importSave');
  const file = document.createElement('input');
  file.type = 'file';
  file.accept = '.json,application/json';
  file.onchange = async () => {
    const selected = file.files?.[0];
    if (!selected) return;
    try {
      const storage = lobbyStorage();
      if (!storage || selected.size > 131072) throw Error();
      importSaveArchive(storage, await selected.text());
      onImported();
      status.textContent = t('saveImported');
      backup.disabled = false;
    } catch {
      status.textContent = t('saveTransferError');
    } finally {
      file.value = '';
    }
  };
  label.append(file);
  const backup = document.createElement('button');
  backup.type = 'button';
  backup.textContent = t('exportBackup');
  backup.disabled = !latestSaveBackup(
    lobbyStorage() ?? { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  );
  backup.onclick = () => {
    const storage = lobbyStorage(),
      text = storage && latestSaveBackup(storage);
    if (text) download(text, 'khadok-before-import.json');
  };
  group.append(legend, help, exportButton, label, backup, status);
  return group;
}
