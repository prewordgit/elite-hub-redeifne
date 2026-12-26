export interface SettingRecord {
  key: string;
  value: string;
  created_at?: string;
  updated_at?: string;
}

export type SettingsMap = Record<string, any>;

export const DEFAULT_SETTINGS: SettingsMap = {
  store_name: 'Elite Hub',
  store_description: "Elite Hub is Bangladesh's premium streetwear brand, bridging urban aesthetics with premium comfort and quality.",
  store_logo: '',
  store_favicon: '',
  contact_email: 'hello@elitehub.com.bd',
  phone_number: '+880-1700-0005888',
  store_address: 'House 42, Road 5, Dhanmondi, Dhaka 1205',
  
  shipping_inside_dhaka: 60,
  shipping_outside_dhaka: 120,
  free_shipping_enabled: true,
  free_shipping_threshold: 1500,
  delivery_inside: '1–2 Business Days',
  delivery_outside: '3–5 Business Days',

  cod_enabled: true,
  cod_extra_charge: 0,

  notification_order_emails: true,
  notification_customer_emails: true,
  notification_admin_emails: true,
  notification_sms: false,
  notification_whatsapp: false,

  admin_name: 'Admin User',
  admin_email: 'admin@elitehub.com',
  admin_avatar: '',
};
