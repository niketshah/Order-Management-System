export enum EButtonType {
  UPLOAD = 'upload',
  ADD = 'add',
  PUSH = 'push',
  REVERT = 'revert',
  APPROVE = 'approve',
  REJECT = 'reject',
  EDIT = 'edit',
  DELETE = 'delete',
  EXPORT_CSV = 'export_csv',
  EXPORT_EXCEL = 'export_excel',
  CONFIG = 'config',
  FILTER = 'filter',
  DUPLICATE = 'duplicate',
  CLONE = 'clone',
  INFO = 'info',
  ERROR_INFO = 'error_info',
  CHAT = 'chat',
  REFRESH = 'refresh',
  SYNC = 'sync',
  USER_INFO = 'user_info',
  PRIMARY = 'primary',
  LEDGER = 'ledger',
  REMOVE = 'remove',
  COPY = 'copy',
  MOVE = 'move',
  POSITIVE = 'positive',
  NEGATIVE = 'negative',
  SUBMIT = 'submit',
  SET_OFF = 'set_off',
  SPLIT = 'split',
  LINK = 'link',
  SAVE = 'save',
  CANCEL = 'cancel',
  VIEW = 'view',
  DOWNLOAD = 'download',
  HISTORY = 'history',
  UNLINK = 'unlink',
  CREDIT = 'credit',
  TOGGLE = 'toggle',
  ELLIPSIS = 'ellipsis',
  MINIMIZE = 'minimize',
  MAXIMIZE = 'maximize',
  GENERATE_INVOICE = 'generate_invoice',
  CANCEL_INVOICE = 'cancel_invoice',
  SEARCH = 'search',
  PRINT = 'print',
  CUSTOM_LINK = 'custom_link',
  API_KEY = 'api_key',
  CALENDER = 'CALENDER',
  RULE = 'rule',
  ASSIGN_USERS = 'assign_users',
  BACK = 'back',
  CLEAR = 'clear',
  FOLDER = 'folder',
  PLUS = 'plus',
  MINUS = 'minus',
  CONVERT = 'convert',
  REDIRECT = 'redirect',
  MAPPING = 'mapping',
  ACTIVE = 'active',
  INACTIVE = 'inactive'
}

export interface IButtonConfig {
  icon: string;
  severity: 'success' | 'info' | 'warn' | 'danger' | 'help' | 'primary' | 'secondary' | 'contrast';
  tooltipText: string;
  tooltipPosition: 'right' | 'left' | 'top' | 'bottom';
  outlined: boolean;
  rounded: boolean;
  raised: boolean;
  text: boolean;
}

export const ButtonMapper: Record<EButtonType, IButtonConfig> = {
  [EButtonType.UPLOAD]: {
    icon: 'pi pi-upload',
    severity: 'success',
    tooltipText: 'Upload File(s)',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.ADD]: {
    icon: 'pi pi-plus',
    severity: 'success',
    tooltipText: 'Add',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.PUSH]: {
    icon: 'pi pi-forward',
    severity: 'help',
    tooltipText: 'Push',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.REVERT]: {
    icon: 'pi pi-backward',
    severity: 'help',
    tooltipText: 'Revert',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.APPROVE]: {
    icon: 'pi pi-check-circle',
    severity: 'success',
    tooltipText: 'Approve',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.EDIT]: {
    icon: 'pi pi-pencil',
    severity: 'success',
    tooltipText: 'Edit',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.DELETE]: {
    icon: 'pi pi-trash',
    severity: 'danger',
    tooltipText: 'Delete',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.EXPORT_CSV]: {
    icon: 'pi pi-file-export',
    severity: 'info',
    tooltipText: 'Export to CSV',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.EXPORT_EXCEL]: {
    icon: 'pi pi-file-excel',
    severity: 'info',
    tooltipText: 'Export to Excel',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.CONFIG]: {
    icon: 'pi pi-cog',
    severity: 'info',
    tooltipText: 'Configure',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.FILTER]: {
    icon: 'pi pi-filter-slash',
    severity: 'info',
    tooltipText: 'Filter',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.DUPLICATE]: {
    icon: 'pi pi-clone',
    severity: 'warn',
    tooltipText: 'Duplicate',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.INFO]: {
    icon: 'pi pi-info-circle',
    severity: 'help',
    tooltipText: 'More Information',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.ERROR_INFO]: {
    icon: 'pi pi-info-circle',
    severity: 'danger',
    tooltipText: 'Error Information',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.CHAT]: {
    icon: 'pi pi-comments',
    severity: 'info',
    tooltipText: 'Chats',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.REFRESH]: {
    icon: 'pi pi-refresh',
    severity: 'success',
    tooltipText: 'Refresh',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.SYNC]: {
    icon: 'pi pi-sync',
    severity: 'primary',
    tooltipText: 'Sync',
    tooltipPosition: 'left',
    outlined: false,
    rounded: false,
    text: true,
    raised: true
  },
  [EButtonType.USER_INFO]: {
    icon: 'pi pi-user',
    severity: 'primary',
    tooltipText: 'User Information',
    tooltipPosition: 'left',
    outlined: false,
    rounded: false,
    text: true,
    raised: true
  },
  [EButtonType.SAVE]: {
    icon: 'pi pi-save',
    severity: 'primary',
    tooltipText: 'Save',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.CANCEL]: {
    icon: 'pi pi-times',
    severity: 'secondary',
    tooltipText: 'Cancel',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.REJECT]: {
    icon: 'pi pi-times',
    severity: 'danger',
    tooltipText: 'Reject',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.VIEW]: {
    icon: 'pi pi-eye',
    severity: 'info',
    tooltipText: 'View',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.DOWNLOAD]: {
    icon: 'pi pi-download',
    severity: 'help',
    tooltipText: 'Download',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.PRIMARY]: {
    icon: '',
    severity: 'primary',
    tooltipText: '',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.LEDGER]: {
    icon: 'pi pi-book',
    severity: 'secondary',
    tooltipText: 'Ledger',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.REMOVE]: {
    icon: 'pi pi-minus',
    severity: 'danger',
    tooltipText: 'Remove',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.COPY]: {
    icon: 'pi pi-copy',
    severity: 'danger',
    tooltipText: 'Apply to All',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.MOVE]: {
    icon: 'pi pi-delete-left',
    severity: 'help',
    tooltipText: 'Move',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.POSITIVE]: {
    icon: 'pi pi-check',
    severity: 'primary',
    tooltipText: 'Yes',
    tooltipPosition: 'left',
    outlined: false,
    text: false,
    rounded: false,
    raised: true
  },
  [EButtonType.NEGATIVE]: {
    icon: 'pi pi-times',
    severity: 'danger',
    tooltipText: 'No',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: false,
    raised: true
  },
  [EButtonType.ACTIVE]: {
    icon: 'pi pi-check',
    severity: 'primary',
    tooltipText: 'Yes',
    tooltipPosition: 'left',
    outlined: false,
    text: false,
    rounded: true,
    raised: true
  },
  [EButtonType.INACTIVE]: {
    icon: 'pi pi-times',
    severity: 'danger',
    tooltipText: 'No',
    tooltipPosition: 'left',
    outlined: false,
    text: false,
    rounded: true,
    raised: true
  },
  [EButtonType.SUBMIT]: {
    icon: '',
    severity: 'primary',
    tooltipText: 'Submit',
    tooltipPosition: 'left',
    outlined: false,
    text: false,
    rounded: false,
    raised: true
  },
  [EButtonType.SPLIT]: {
    icon: 'pi pi-share-alt',
    severity: 'primary',
    tooltipText: 'Split',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.SET_OFF]: {
    icon: 'pi pi-wallet',
    severity: 'primary',
    tooltipText: 'Set off',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.LINK]: {
    icon: 'pi pi-link',
    severity: 'success',
    tooltipText: 'Link',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.UNLINK]: {
    icon: 'pi pi-unlock',
    severity: 'danger',
    tooltipText: 'Unlink',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.HISTORY]: {
    icon: 'pi pi-history',
    severity: 'success',
    tooltipText: 'History',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.CREDIT]: {
    icon: 'pi pi-credit-card',
    severity: 'help',
    tooltipText: 'Credit',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.CALENDER]: {
    icon: 'pi pi-calendar-plus',
    severity: 'help',
    tooltipText: '',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.TOGGLE]: {
    icon: 'pi pi-bars',
    severity: 'secondary',
    tooltipText: '',
    tooltipPosition: 'left',
    outlined: false,
    rounded: false,
    text: true,
    raised: false
  },
  [EButtonType.ELLIPSIS]: {
    icon: 'pi pi-ellipsis-v',
    severity: 'secondary',
    tooltipText: 'Show More',
    tooltipPosition: 'left',
    outlined: false,
    rounded: false,
    text: true,
    raised: false
  },
  [EButtonType.MINIMIZE]: {
    icon: 'pi pi-window-minimize',
    severity: 'primary',
    tooltipText: 'Minimize',
    tooltipPosition: 'left',
    outlined: false,
    rounded: false,
    text: false,
    raised: false
  },
  [EButtonType.MAXIMIZE]: {
    icon: 'pi pi-window-maximize',
    severity: 'primary',
    tooltipText: 'Maximize',
    tooltipPosition: 'left',
    outlined: false,
    rounded: false,
    text: false,
    raised: false
  },
  [EButtonType.GENERATE_INVOICE]: {
    icon: 'pi pi-qrcode ',
    severity: 'help',
    tooltipText: 'Generate Invoice',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.SEARCH]: {
    icon: 'pi pi-search',
    severity: 'primary',
    tooltipText: 'Search',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.PRINT]: {
    icon: 'pi pi-print',
    severity: 'primary',
    tooltipText: 'Print',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.CUSTOM_LINK]: {
    icon: 'pi pi-link',
    severity: 'primary',
    tooltipText: 'CUSTOM',
    tooltipPosition: 'left',
    outlined: false,
    rounded: false,
    text: true,
    raised: true
  },
  [EButtonType.API_KEY]: {
    icon: 'pi pi-key',
    severity: 'success',
    tooltipText: 'View Api Key',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.RULE]: {
    icon: 'pi pi-building',
    severity: 'secondary',
    tooltipText: 'Rule',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.ASSIGN_USERS]: {
    icon: 'pi pi-users',
    severity: 'secondary',
    tooltipText: 'Assign Users',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.BACK]: {
    icon: 'pi pi-arrow-left',
    severity: 'secondary',
    tooltipText: 'Back',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.CLEAR]: {
    icon: 'pi pi-eraser',
    severity: 'danger',
    tooltipText: 'Clear',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.FOLDER]: {
    icon: 'pi pi-folder-open',
    severity: 'primary',
    tooltipText: 'List',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.PLUS]: {
    icon: 'pi pi-plus',
    severity: 'info',
    tooltipText: 'expand',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.MINUS]: {
    icon: 'pi pi-minus',
    severity: 'info',
    tooltipText: 'collapse',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.CANCEL_INVOICE]: {
    icon: 'pi pi-times-circle',
    severity: 'danger',
    tooltipText: 'Cancel Invoice',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  },
  [EButtonType.CONVERT]: {
    icon: 'pi pi-arrow-right-arrow-left',
    severity: 'success',
    tooltipText: 'Refresh',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.REDIRECT]: {
    icon: 'pi pi-external-link',
    severity: 'success',
    tooltipText: 'Redirect',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.CLONE]: {
    icon: 'pi pi-clone',
    severity: 'success',
    tooltipText: 'Clone',
    tooltipPosition: 'left',
    outlined: false,
    rounded: true,
    text: true,
    raised: true
  },
  [EButtonType.MAPPING]: {
    icon: 'pi pi-sitemap',
    severity: 'success',
    tooltipText: 'Mapping',
    tooltipPosition: 'left',
    outlined: false,
    text: true,
    rounded: true,
    raised: true
  }
};
