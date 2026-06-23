import { useNoteStore } from '../../store/useNoteStore';
import { Modal } from '../ui/Modal';
import { AIConvertForm } from './AIConvertForm';

export function AIConvertModal() {
  const open = useNoteStore((s) => s.isAIModalOpen);
  const close = useNoteStore((s) => s.closeAIModal);

  return (
    <Modal open={open} onClose={close} title="✨ AI ile nota dönüştür">
      <AIConvertForm onDone={close} />
    </Modal>
  );
}
