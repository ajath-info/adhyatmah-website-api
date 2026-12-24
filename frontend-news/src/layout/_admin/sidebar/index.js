import React from 'react';
import PropTypes from 'prop-types';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useRouter } from '@bprogress/next';

// mui
import {
  styled,
  alpha,
  useMediaQuery,
  Fab,
  Box,
  ListItemText,
  List,
  Tooltip,
  ListItem,
  ListItemButton,
  ListItemIcon,
  useTheme,
  Collapse,
  Popover
} from '@mui/material';
import MuiDrawer from '@mui/material/Drawer';

// icons
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import { LuLayoutDashboard } from 'react-icons/lu';
import { FaRegBuilding } from 'react-icons/fa';
import { TbCategory2 } from 'react-icons/tb';
import { BsShop } from 'react-icons/bs';
import { BsListStars } from 'react-icons/bs';
import { BsCart3 } from 'react-icons/bs';
import { LuUsers } from 'react-icons/lu';
import { LuUserCog } from 'react-icons/lu';
import { SlEnvolopeLetter } from 'react-icons/sl';
import { IoSettingsOutline } from 'react-icons/io5';
import { RiCoupon5Line } from 'react-icons/ri';
import { MdCurrencyRupee } from 'react-icons/md';
import { BsCashCoin } from 'react-icons/bs';
import { HiOutlineShoppingBag } from 'react-icons/hi2';
import { PiShootingStarBold } from 'react-icons/pi';
import { IoChevronDown } from 'react-icons/io5';
import { GoDotFill, GoDot } from 'react-icons/go';
import { BsCalendarCheck } from 'react-icons/bs';
import { MdArticle } from "react-icons/md";
import { BiCategoryAlt } from "react-icons/bi";
import { BsBriefcase, BsPersonLinesFill } from "react-icons/bs";
import { MdLanguage } from "react-icons/md";

// components
import Scrollbar from 'src/components/scrollbar';

// Dashboard Side NevLinks
export const navlinks = [
  {
    id: 1,
    title: 'Dashboard',
    slug: 'dashboard',
    icon: <LuLayoutDashboard />
  },
  {
    id: 2,
    title: 'Categories',
    icon: <TbCategory2 />,
    isSearch: true,
    children: [
      {
        id: 151,
        title: 'Parent Categories',
        slug: 'categories',
        icon: <TbCategory2 />,
        isSearch: true
      },
      {
        id: 16,
        title: 'Sub Categories',
        slug: 'categories/sub-categories',
        icon: <TbCategory2 />,
        isSearch: true
      },
      {
        id: 17,
        title: 'Child Categories',
        slug: 'categories/child-categories',
        icon: <TbCategory2 />,
        isSearch: true
      }
    ]
  },

  {
    id: 4,
    title: 'Brands',
    slug: 'brands',
    icon: <FaRegBuilding />,
    isSearch: true
  },
  {
    id: 15,
    title: 'Attributes',
    slug: 'attributes',
    icon: <PiShootingStarBold />,
    isSearch: false
  },
  {
    id: 5,
    title: 'Products',
    slug: 'products',
    icon: <BsShop />,
    isSearch: true
  },

  {
    id: 6,
    title: 'Orders',
    slug: 'orders',
    icon: <BsCart3 />,
    isSearch: true
  },
  //   {
  //   title: 'Bookings',
  //   path: '/admin/bookings',
  //   icon: <BsCalendarCheck />,
  // },
  {
    id: 11,
    title: 'Bookings',
    slug: 'bookings', // ✅ slug hona chahiye
    icon: <BsCalendarCheck />,
    isSearch: true
  },
  {
    id: 7,
    title: 'Pandit Services',
    slug: 'services',
    icon: <BsShop />,
    isSearch: true
  },
  {
    id: 204,
    title: 'Master Services',
    slug: 'master-services',
    icon: <BsListStars />,
    isSearch: true
  },
  {
    id: 205,
    title: 'Puja Combos',
    icon: <BsListStars />,
    isSearch: true,
    children: [
      {
        id: 2051,
        title: 'All Combos',
        slug: 'puja-combos',
        icon: <BsListStars />,
        isSearch: true
      },
      {
        id: 2052,
        title: 'Add New Combo',
        slug: 'puja-combos/add',
        icon: <BsListStars />,
        isSearch: false
      }
    ]
  },
  {
    id: 8,
    title: 'Users',
    slug: 'users',
    icon: <LuUsers />,
    isSearch: true
  },
  {
    id: 203,
    title: 'Vendors',
    slug: 'vendors',
    icon: <LuUserCog />,
    isSearch: true
  },
  {
    id: 210,
    title: 'Shops',
    slug: 'product-shops',
    icon: <HiOutlineShoppingBag />,
    isSearch: true
  },
  {
    id: 9,
    title: 'Payouts',
    slug: 'payouts',
    icon: <BsCashCoin />,
    isSearch: false
  },
  {
    id: 10,
    title: 'Coupon codes',
    slug: 'coupon-codes',
    icon: <RiCoupon5Line />,
    isSearch: true
  },

  {
    id: 12,
    title: 'Currencies',
    slug: 'currencies',
    icon: <MdCurrencyRupee />,
    isSearch: true
  },

  {
    id: 208,
    title: 'Languages',
    slug: 'languages',
    icon: <MdLanguage />,
    isSearch: true
  },

  {
    id: 13,
    title: 'Newsletter',
    slug: 'newsletter',
    icon: <SlEnvolopeLetter />,
    isSearch: false
  },
  {
    id: 200,
    title: "Content",
    icon: <MdArticle />,
    isSearch: true,
    children: [
      {
        id: 201,
        title: "Blog Categories",
        slug: "blog-categories",
        icon: <BiCategoryAlt />,
        isSearch: true
      },
      {
        id: 202,
        title: "Articles",
        slug: "articles",
        icon: <MdArticle />,
        isSearch: true
      }
    ]
  },
  {
    id: 209,
    title: "Careers",
    icon: <BsBriefcase />,
    isSearch: true,
    children: [
      {
        id: 206,
        title: "Jobs",
        slug: "careers/jobs",
        icon: <BsBriefcase />,
        isSearch: true
      },
      {
        id: 207,
        title: "Applications",
        slug: "careers/applications",
        icon: <BsPersonLinesFill />,
        isSearch: true
      }
    ]
  },
  {
    id: 14,
    title: 'Settings',
    slug: 'settings',
    icon: <IoSettingsOutline />,
    isSearch: false,
    children: [
      {
        id: 18,
        title: 'Profile',
        slug: 'settings',
        icon: <TbCategory2 />,
        isSearch: true
      },
      {
        id: 19,
        title: 'Main',
        slug: 'settings/main',
        icon: <TbCategory2 />,
        isSearch: true
      },
      {
        id: 20,
        title: 'General',
        slug: 'settings/general',
        icon: <TbCategory2 />,
        isSearch: true
      },
      {
        id: 21,
        title: 'Branding',
        slug: 'settings/branding',
        icon: <TbCategory2 />,
        isSearch: true
      },
      {
        id: 22,
        title: 'Home',
        slug: 'settings/home',
        icon: <TbCategory2 />,
        isSearch: true
      },
      {
        id: 23,
        title: 'Change Password',
        slug: 'settings/change-password',
        icon: <TbCategory2 />,
        isSearch: true
      }
    ]
  }
];

const drawerWidth = 240;
const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen
  }),
  overflowX: 'hidden',
  borderRadius: 0,
  [theme.breakpoints.down('md')]: {
    position: 'fixed'
  }
});
const closedMixin = (theme) => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen
  }),
  overflowX: 'hidden',
  width: `0px`,
  borderRadius: 0,
  [theme.breakpoints.up('md')]: {
    width: `calc(${theme.spacing(9)} + 1px)`
  },
  [theme.breakpoints.down('md')]: {
    position: 'fixed'
  }
});

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== 'open'
})(({ theme, open }) => ({
  width: drawerWidth,
  zIndex: 11,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',

  ...(open && {
    ...openedMixin(theme),
    '& .MuiDrawer-paper': openedMixin(theme)
  }),
  ...(!open && {
    ...closedMixin(theme),
    '& .MuiDrawer-paper': closedMixin(theme)
  })
}));

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar
}));

export default function Sidebar({ handleDrawerToggle, open }) {
  const theme = useTheme();

  const router = useRouter();
  const pathname = usePathname();
  const [active, setActive] = React.useState('');
  const [initial, setInitial] = React.useState(false);
  const [expanded, setExpanded] = React.useState({});
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [hoveredItem, setHoveredItem] = React.useState(null);
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  React.useEffect(() => {
    setActive(pathname);
    setInitial(true);
    // Auto-expand the parent menu that contains the active route
    const matchParent = navlinks.find(
      (item) =>
        Array.isArray(item.children) &&
        item.children.some((v) => pathname === '/admin/' + v.slug || pathname.startsWith('/admin/' + v.slug + '/'))
    );
    if (matchParent) {
      setExpanded((prev) => ({ ...prev, [matchParent.id]: true }));
    }
  }, [pathname]);

  const isRouteActive = (slug) => {
    if (!slug || !initial) return false;
    const href = '/admin/' + slug;
    return active === href || active.startsWith(href + '/');
  };

  const isChildRouteActive = (child, siblings = []) => {
    if (!child?.slug || !initial) return false;
    const href = '/admin/' + child.slug;
    if (active === href) return true;
    if (!active.startsWith(href + '/')) return false;
    // Defer to a more specific sibling (e.g. "puja-combos/add" over "puja-combos", or "settings/main" over "settings")
    return !siblings.some((sib) => {
      if (sib.id === child.id || !sib.slug) return false;
      const sibHref = '/admin/' + sib.slug;
      return sibHref.length > href.length && (active === sibHref || active.startsWith(sibHref + '/'));
    });
  };

  const handleClick = (e, item) => {
    setHoveredItem(item.id);
    setAnchorEl(e.currentTarget);
  };

  return (
    <div>
      <Drawer
        variant="permanent"
        open={open}
        sx={{
          '&.MuiDrawer-root': {
            '.MuiPaper-root': {
              overflow: { xs: 'hidden', md: 'unset' },
              zIndex: 998 + '!important'
            }
          }
        }}
      >
        <DrawerHeader />
        <Box
          sx={{
            position: 'absolute',
            right: -15,
            top: 85,
            zIndex: 9999999,
            display: { xs: 'none', md: 'flex' }
          }}
        >
          <Fab
            size="small"
            aria-label="open drawer"
            onClick={handleDrawerToggle}
            edge="start"
            sx={{
              bgcolor: theme.palette.background.paper,
              border: '1px solid' + theme.palette.divider,
              boxShadow: 'none',
              height: 25,
              minHeight: 25,
              width: 25,
              ':hover': {
                bgcolor: theme.palette.background.paper
              },
              svg: {
                color: theme.palette.text.primary
              }
            }}
          >
            {open ? <IoIosArrowBack /> : <IoIosArrowForward />}
          </Fab>
        </Box>
        <Scrollbar
          sx={{
            height: 1,
            '& .simplebar-content': {
              height: 1,
              display: 'flex',
              flexDirection: 'column'
            }
          }}
        >
          <List
            sx={{
              px: 1.25,
              gap: 0.5,
              display: 'flex',
              flexDirection: 'column',
              py: 1.75
            }}
          >
            {navlinks.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isParentChildActive = hasChildren && initial && item.children.some((v) => isRouteActive(v.slug));
              const isDirectActive = !hasChildren && isRouteActive(item.slug);
              const isExpanded = Boolean(open && expanded[item.id]);
              const isActive = isDirectActive || isParentChildActive;

              return (
                <div key={item.id}>
                  <ListItem disablePadding sx={{ display: 'block' }}>
                    <Tooltip title={open ? '' : item.title} placement="right" arrow leaveDelay={150}>
                      <ListItemButton
                        {...(hasChildren
                          ? open
                            ? { onClick: () => handleExpand(item.id) }
                            : { onMouseEnter: (e) => handleClick(e, item) }
                          : {
                              component: Link,
                              href: '/admin/' + item.slug,
                              onClick: () => {
                                if (isMobile) handleDrawerToggle();
                              }
                            })}
                        sx={{
                          position: 'relative',
                          minHeight: 42,
                          justifyContent: open ? 'initial' : 'center',
                          px: open ? 1.5 : 0,
                          borderRadius: '10px',
                          color: isActive
                            ? (t) => (t.palette.mode === 'dark' ? '#FDBA74' : '#C2410C')
                            : isExpanded
                              ? 'text.primary'
                              : 'text.secondary',
                          background: isActive
                            ? (t) =>
                                t.palette.mode === 'dark'
                                  ? `linear-gradient(90deg, ${alpha('#FB8B05', 0.22)} 0%, ${alpha('#FB8B05', 0.08)} 100%)`
                                  : `linear-gradient(90deg, ${alpha('#FB8B05', 0.16)} 0%, ${alpha('#FB8B05', 0.05)} 100%)`
                            : isExpanded
                              ? (t) => alpha(t.palette.text.primary, t.palette.mode === 'dark' ? 0.06 : 0.04)
                              : 'transparent',
                          transition: 'background 150ms ease, color 150ms ease',
                          '&::before': isActive
                            ? {
                                content: '""',
                                position: 'absolute',
                                left: 0,
                                top: 8,
                                bottom: 8,
                                width: 3,
                                borderRadius: '0 3px 3px 0',
                                bgcolor: '#FB8B05'
                              }
                            : undefined,
                          '& .MuiListItemIcon-root': {
                            color: isActive ? '#FB8B05' : isExpanded ? 'text.primary' : 'text.secondary',
                            transition: 'color 150ms ease'
                          },
                          '& .MuiTypography-root': {
                            fontWeight: isActive ? 700 : isExpanded ? 600 : 500,
                            fontSize: 13.5
                          },
                          '&:hover': {
                            color: isActive
                              ? (t) => (t.palette.mode === 'dark' ? '#FED7AA' : '#C2410C')
                              : '#FB8B05',
                            bgcolor: (t) => alpha('#FB8B05', t.palette.mode === 'dark' ? 0.14 : 0.08),
                            '& .MuiListItemIcon-root': {
                              color: '#FB8B05'
                            }
                          }
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 0,
                            mr: open ? 1.5 : 0,
                            justifyContent: 'center',
                            fontSize: 19
                          }}
                        >
                          {item.icon}
                        </ListItemIcon>

                        {open && (
                          <ListItemText
                            primary={item.title}
                            sx={{
                              m: 0,
                              overflow: 'hidden',
                              textTransform: 'capitalize'
                            }}
                          />
                        )}

                        {hasChildren && open && (
                          <ListItemIcon
                            sx={{
                              minWidth: 0,
                              ml: 'auto',
                              mr: 0,
                              fontSize: 15,
                              opacity: isExpanded || isActive ? 1 : 0.65,
                              transition: 'transform 200ms ease, opacity 150ms ease',
                              transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)'
                            }}
                          >
                            <IoChevronDown />
                          </ListItemIcon>
                        )}
                      </ListItemButton>
                    </Tooltip>
                  </ListItem>

                  {hasChildren && (
                    <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                      <List
                        component="div"
                        disablePadding
                        sx={{
                          mt: 0.5,
                          mb: 0.5,
                          ml: 2.75,
                          pl: 1.25,
                          borderLeft: '1.5px solid',
                          borderColor: (t) =>
                            isParentChildActive
                              ? alpha('#FB8B05', 0.5)
                              : alpha(t.palette.divider, t.palette.mode === 'dark' ? 0.45 : 0.8),
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0.25
                        }}
                      >
                        {item.children.map((child) => {
                          const childActive = isChildRouteActive(child, item.children);
                          return (
                            <ListItemButton
                              key={child.id}
                              component={Link}
                              href={'/admin/' + child.slug}
                              onClick={() => {
                                if (isMobile) handleDrawerToggle();
                              }}
                              sx={{
                                minHeight: 36,
                                px: 1.25,
                                py: 0.5,
                                borderRadius: '8px',
                                color: childActive
                                  ? (t) => (t.palette.mode === 'dark' ? '#FDBA74' : '#C2410C')
                                  : 'text.secondary',
                                bgcolor: childActive
                                  ? (t) => alpha('#FB8B05', t.palette.mode === 'dark' ? 0.16 : 0.1)
                                  : 'transparent',
                                transition: 'background-color 140ms ease, color 140ms ease',
                                '& .MuiTypography-root': {
                                  fontSize: 13,
                                  fontWeight: childActive ? 700 : 500
                                },
                                '&:hover': {
                                  color: '#FB8B05',
                                  bgcolor: (t) => alpha('#FB8B05', t.palette.mode === 'dark' ? 0.14 : 0.08),
                                  '& .nav-child-dot': {
                                    bgcolor: '#FB8B05',
                                    transform: 'scale(1.25)'
                                  }
                                }
                              }}
                            >
                              <Box
                                className="nav-child-dot"
                                sx={{
                                  width: childActive ? 6 : 5,
                                  height: childActive ? 6 : 5,
                                  borderRadius: '50%',
                                  mr: 1.25,
                                  flexShrink: 0,
                                  bgcolor: childActive
                                    ? '#FB8B05'
                                    : (t) => alpha(t.palette.text.secondary, 0.4),
                                  boxShadow: childActive ? `0 0 0 3px ${alpha('#FB8B05', 0.2)}` : 'none',
                                  transition: 'all 140ms ease'
                                }}
                              />
                              <ListItemText primary={child.title} sx={{ m: 0 }} />
                            </ListItemButton>
                          );
                        })}
                      </List>
                    </Collapse>
                  )}

                  {hasChildren && !open && hoveredItem === item.id && anchorEl && (
                    <Popover
                      open={hoveredItem === item.id}
                      anchorEl={anchorEl}
                      onClose={() => {
                        setHoveredItem(null);
                        setAnchorEl(null);
                      }}
                      anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'right'
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left'
                      }}
                      slotProps={{
                        paper: {
                          onMouseEnter: () => setHoveredItem(item.id),
                          onMouseLeave: () => {
                            setHoveredItem(null);
                            setAnchorEl(null);
                          },
                          sx: {
                            minWidth: 205,
                            p: 0.75,
                            bgcolor: 'background.paper',
                            boxShadow: (t) =>
                              t.palette.mode === 'dark'
                                ? '0 16px 36px rgba(0,0,0,0.5)'
                                : '0 12px 30px rgba(15,23,42,0.12)',
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 2.25,
                            pointerEvents: 'auto',
                            ml: 1.5
                          }
                        }
                      }}
                    >
                      <List component="div" disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                        <Box
                          sx={{
                            px: 1.25,
                            py: 0.5,
                            fontSize: 10.5,
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: 'text.secondary'
                          }}
                        >
                          {item.title}
                        </Box>
                        {item.children.map((child) => {
                          const childActive = isChildRouteActive(child, item.children);
                          return (
                            <ListItemButton
                              key={child.id}
                              onClick={() => {
                                router.push('/admin/' + child.slug);
                                setHoveredItem(null);
                                setAnchorEl(null);
                              }}
                              sx={{
                                minHeight: 36,
                                px: 1.25,
                                py: 0.5,
                                borderRadius: '8px',
                                color: childActive
                                  ? (t) => (t.palette.mode === 'dark' ? '#FDBA74' : '#C2410C')
                                  : 'text.primary',
                                bgcolor: childActive ? alpha('#FB8B05', 0.12) : 'transparent',
                                '& .MuiTypography-root': {
                                  fontSize: 13,
                                  fontWeight: childActive ? 700 : 500
                                },
                                '&:hover': {
                                  color: '#FB8B05',
                                  bgcolor: alpha('#FB8B05', 0.08)
                                }
                              }}
                            >
                              <ListItemText primary={child.title} sx={{ m: 0 }} />
                            </ListItemButton>
                          );
                        })}
                      </List>
                    </Popover>
                  )}
                </div>
              );
            })}
          </List>
        </Scrollbar>
      </Drawer>
    </div>
  );
}
Sidebar.propTypes = {
  handleDrawerToggle: PropTypes.func.isRequired,

  open: PropTypes.bool.isRequired
};