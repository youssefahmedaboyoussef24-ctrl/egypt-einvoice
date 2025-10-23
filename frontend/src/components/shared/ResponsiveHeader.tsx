import React from 'react';
import {
  AppBar,
  Box,
  IconButton,
  Toolbar,
  Typography,
  useTheme,
  useMediaQuery,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Badge,
  Button,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  Settings as SettingsIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
  Help as HelpIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { ThemeSwitcher } from '../ThemeSwitcher';

interface HeaderProps {
  title: string;
  onMenuClick?: () => void;
  onLogout?: () => void;
  onSettings?: () => void;
  onHelp?: () => void;
  userName?: string;
  userAvatar?: string;
  notificationsCount?: number;
  isOffline?: boolean;
  actions?: React.ReactNode;
}

export const ResponsiveHeader: React.FC<HeaderProps> = ({
  title,
  onMenuClick,
  onLogout,
  onSettings,
  onHelp,
  userName,
  userAvatar,
  notificationsCount = 0,
  isOffline,
  actions,
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const isSmall = useMediaQuery(theme.breakpoints.down('md'));
  const [userMenuAnchor, setUserMenuAnchor] = React.useState<null | HTMLElement>(null);
  const [notificationsAnchor, setNotificationsAnchor] = React.useState<null | HTMLElement>(null);

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null);
  };

  const handleNotificationsOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationsAnchor(event.currentTarget);
  };

  const handleNotificationsClose = () => {
    setNotificationsAnchor(null);
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: theme.zIndex.drawer + 1,
        transition: theme.transitions.create(['width', 'margin'], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.leavingScreen,
        }),
      }}
    >
      <Toolbar>
        {onMenuClick && (
          <IconButton
            color="inherit"
            aria-label={t('common.menu')}
            onClick={onMenuClick}
            edge="start"
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
        )}

        <Typography
          variant="h6"
          noWrap
          component="div"
          sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }}
        >
          {title}
        </Typography>

        {isOffline && (
          <Button
            color="inherit"
            variant="outlined"
            size="small"
            sx={{
              mr: 2,
              borderColor: 'error.main',
              color: 'error.main',
              '&:hover': {
                borderColor: 'error.dark',
                backgroundColor: 'error.dark',
                color: 'common.white',
              },
            }}
          >
            {t('common.offline')}
          </Button>
        )}

        {actions}

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {!isSmall && <LanguageSwitcher />}
          <ThemeSwitcher />

          <IconButton
            color="inherit"
            onClick={handleNotificationsOpen}
            sx={{ mr: 1 }}
          >
            <Badge badgeContent={notificationsCount} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          <IconButton
            onClick={handleUserMenuOpen}
            sx={{
              p: 0,
              border: '2px solid',
              borderColor: 'transparent',
              '&:hover': {
                borderColor: 'primary.main',
              },
            }}
          >
            <Avatar
              alt={userName}
              src={userAvatar}
              sx={{
                width: 32,
                height: 32,
                bgcolor: userAvatar ? 'transparent' : 'primary.main',
              }}
            >
              {!userAvatar && userName?.[0].toUpperCase()}
            </Avatar>
          </IconButton>
        </Box>

        {/* قائمة المستخدم */}
        <Menu
          anchorEl={userMenuAnchor}
          open={Boolean(userMenuAnchor)}
          onClose={handleUserMenuClose}
          onClick={handleUserMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            elevation: 3,
            sx: {
              mt: 1,
              minWidth: 200,
            },
          }}
        >
          <MenuItem>
            <ListItemIcon>
              <PersonIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary={userName}
              secondary={t('common.profile')}
            />
          </MenuItem>
          {onSettings && (
            <MenuItem onClick={onSettings}>
              <ListItemIcon>
                <SettingsIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={t('common.settings')} />
            </MenuItem>
          )}
          {onHelp && (
            <MenuItem onClick={onHelp}>
              <ListItemIcon>
                <HelpIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={t('common.help')} />
            </MenuItem>
          )}
          {onLogout && (
            <MenuItem onClick={onLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={t('common.logout')} />
            </MenuItem>
          )}
        </Menu>

        {/* قائمة الإشعارات */}
        <Menu
          anchorEl={notificationsAnchor}
          open={Boolean(notificationsAnchor)}
          onClose={handleNotificationsClose}
          onClick={handleNotificationsClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            elevation: 3,
            sx: {
              mt: 1,
              width: 320,
              maxHeight: 400,
            },
          }}
        >
          {/* يمكن إضافة مكون الإشعارات هنا */}
          <MenuItem>
            <Typography variant="body2" color="textSecondary">
              {t('common.noNotifications')}
            </Typography>
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};