import React, { useEffect } from 'react';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Tooltip,
  useTheme,
  useMediaQuery,
  Collapse,
  ListItemButton,
} from '@mui/material';
import {
  ChevronRight as ChevronRightIcon,
  ChevronLeft as ChevronLeftIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

export interface NavigationItem {
  id: string;
  title: string;
  icon: React.ReactNode;
  path?: string;
  children?: NavigationItem[];
  disabled?: boolean;
  requiredPermissions?: string[];
  badge?: number | string;
}

interface ResponsiveDrawerProps {
  items: NavigationItem[];
  open: boolean;
  onToggle: () => void;
  width?: number;
  onPermissionCheck?: (permissions: string[]) => boolean;
}

export const ResponsiveDrawer: React.FC<ResponsiveDrawerProps> = ({
  items,
  open,
  onToggle,
  width = 240,
  onPermissionCheck,
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const isSmall = useMediaQuery(theme.breakpoints.down('md'));
  const [expandedItems, setExpandedItems] = React.useState<string[]>([]);

  // تحديث القوائم المفتوحة عند تغيير المسار
  useEffect(() => {
    const currentPath = location.pathname;
    const parentIds = items
      .filter((item) => item.children?.some((child) => child.path === currentPath))
      .map((item) => item.id);
    setExpandedItems(parentIds);
  }, [location.pathname, items]);

  const handleNavigation = (path?: string) => {
    if (path) {
      navigate(path);
      if (isSmall) {
        onToggle();
      }
    }
  };

  const handleExpand = (itemId: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const renderNavigationItem = (item: NavigationItem, level = 0) => {
    const isSelected = location.pathname === item.path;
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.id);
    const hasPermission =
      !item.requiredPermissions ||
      !onPermissionCheck ||
      onPermissionCheck(item.requiredPermissions);

    if (!hasPermission) return null;

    return (
      <React.Fragment key={item.id}>
        <ListItem
          disablePadding
          sx={{
            display: 'block',
            '& .MuiListItemButton-root': {
              pl: level * 2 + 2,
            },
          }}
        >
          <ListItemButton
            selected={isSelected}
            onClick={() => (hasChildren ? handleExpand(item.id) : handleNavigation(item.path))}
            disabled={item.disabled}
            sx={{
              minHeight: 48,
              justifyContent: open ? 'initial' : 'center',
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 0,
                mr: open ? 2 : 'auto',
                justifyContent: 'center',
              }}
            >
              <Tooltip title={open ? '' : t(item.title)} placement="right" arrow>
                {item.icon}
              </Tooltip>
            </ListItemIcon>
            <ListItemText
              primary={t(item.title)}
              sx={{
                opacity: open ? 1 : 0,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            />
            {hasChildren && open && (isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
          </ListItemButton>
        </ListItem>
        {hasChildren && (
          <Collapse in={isExpanded && open} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children.map((child) => renderNavigationItem(child, level + 1))}
            </List>
          </Collapse>
        )}
      </React.Fragment>
    );
  };

  return (
    <Drawer
      variant={isSmall ? 'temporary' : 'permanent'}
      open={open}
      onClose={onToggle}
      sx={{
        flexShrink: 0,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        ...(open && {
          ...{
            width,
            '& .MuiDrawer-paper': {
              width,
              overflowX: 'hidden',
              transition: theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
            },
          },
        }),
        ...(!open && {
          ...{
            width: theme.spacing(7),
            '& .MuiDrawer-paper': {
              width: theme.spacing(7),
              overflowX: 'hidden',
              transition: theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.leavingScreen,
              }),
            },
          },
        }),
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          p: 1,
        }}
      >
        <IconButton onClick={onToggle}>
          {theme.direction === 'rtl' ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        </IconButton>
      </Box>
      <List>
        {items.map((item) => renderNavigationItem(item))}
      </List>
    </Drawer>
  );
};