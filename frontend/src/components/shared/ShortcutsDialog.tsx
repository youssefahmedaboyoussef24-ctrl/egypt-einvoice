import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemText,
  Typography,
  IconButton,
  Box,
  Chip,
  useTheme,
  alpha,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import type { ShortcutAction } from './KeyboardShortcuts';

interface ShortcutListProps {
  shortcuts: ShortcutAction[];
}

const ShortcutList: React.FC<ShortcutListProps> = ({ shortcuts }) => {
  const { t } = useTranslation();
  const theme = useTheme();

  const formatShortcut = (shortcut: ShortcutAction) => {
    const parts = [];
    if (shortcut.ctrlKey) parts.push('Ctrl');
    if (shortcut.altKey) parts.push('Alt');
    if (shortcut.shiftKey) parts.push('Shift');
    parts.push(shortcut.key.toUpperCase());
    return parts.join(' + ');
  };

  return (
    <List disablePadding>
      {shortcuts.map((shortcut, index) => (
        <ListItem
          key={index}
          divider={index < shortcuts.length - 1}
          sx={{
            py: 1,
            '&:hover': {
              bgcolor: alpha(theme.palette.primary.main, 0.05),
            },
          }}
        >
          <ListItemText
            primary={t(shortcut.description)}
            secondary={
              <Chip
                label={formatShortcut(shortcut)}
                size="small"
                variant="outlined"
                sx={{
                  mt: 0.5,
                  fontSize: '0.75rem',
                  fontFamily: 'monospace',
                }}
              />
            }
          />
        </ListItem>
      ))}
    </List>
  );
};

interface ShortcutsDialogProps {
  open: boolean;
  onClose: () => void;
  shortcuts: ShortcutAction[];
}

export const ShortcutsDialog: React.FC<ShortcutsDialogProps> = ({
  open,
  onClose,
  shortcuts,
}) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredShortcuts = shortcuts.filter((shortcut) =>
    t(shortcut.description).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const shortcutCategories = {
    navigation: filteredShortcuts.filter((s) => s.ctrlKey),
    actions: filteredShortcuts.filter((s) => !s.ctrlKey && !s.altKey),
    special: filteredShortcuts.filter((s) => s.altKey),
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      scroll="paper"
      PaperProps={{
        elevation: 3,
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 1,
        }}
      >
        <Typography variant="h6">{t('shortcuts.title')}</Typography>
        <IconButton
          edge="end"
          color="inherit"
          onClick={onClose}
          aria-label={t('common.close')}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            {t('shortcuts.navigation')}
          </Typography>
          <ShortcutList shortcuts={shortcutCategories.navigation} />
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            {t('shortcuts.actions')}
          </Typography>
          <ShortcutList shortcuts={shortcutCategories.actions} />
        </Box>

        {shortcutCategories.special.length > 0 && (
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              {t('shortcuts.special')}
            </Typography>
            <ShortcutList shortcuts={shortcutCategories.special} />
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};