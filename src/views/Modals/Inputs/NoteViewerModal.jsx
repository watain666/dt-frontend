import { useTranslation } from 'react-i18next'
import { translate } from '../../../i18n/translate'
import { Box } from '@mui/joy'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
import RichTextEditor from '../../components/RichTextEditor'
function NoteViewerModal({ config }) {
  useTranslation('app')
  const { ResponsiveModal } = useResponsiveModal()
  return (
    <ResponsiveModal
      open={config?.isOpen}
      onClose={config?.onClose}
      size='lg'
      fullWidth={true}
      unmountDelay={250}
      title={config?.title || translate('note_2c924e')}
    >
      <Box
        sx={{
          overflowY: 'auto',
          maxHeight: '60vh',
        }}
      >
        <RichTextEditor value={config?.content || ''} isEditable={false} />
      </Box>
    </ResponsiveModal>
  )
}
export default NoteViewerModal
