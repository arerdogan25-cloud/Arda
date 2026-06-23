import { useNoteStore } from '../../store/useNoteStore';
import { Modal } from '../ui/Modal';
import { SettingsForm } from './SettingsForm';

export function SettingsModal() {
  const open = useNoteStore((s) => s.isSettingsModalOpen);
  const close = useNoteStore((s) => s.closeSettings);

  return (
    <Modal open={open} onClose={close} title="Ayarlar" maxWidth="max-w-lg">
      <SettingsForm />
    </Modal>
  );
}
