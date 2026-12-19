/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Coupon, PromoBanner, LicenseKey, Category } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'b1000000-0000-4000-8000-000000000001',
    name: 'Antivirus & Internet Security',
    description: 'Genuine Quick Heal, K7 Total Security, and Guardian internet security keys.',
    type: 'software',
    icon: '/assets/software-logos/quick-heal-total-security.svg',
    itemCount: 8,
    totalStock: 400,
    slug: 'antivirus-internet-security'
  },
  {
    id: 'b1000000-0000-4000-8000-000000000002',
    name: 'Windows & Operating Systems',
    description: 'Lifetime validity digital keys for Windows 10 and Windows 11 Pro & Enterprise.',
    type: 'software',
    icon: '/assets/software-logos/windows-11-pro-lifetime.svg',
    itemCount: 4,
    totalStock: 200,
    slug: 'windows-operating-systems'
  },
  {
    id: 'b1000000-0000-4000-8000-000000000003',
    name: 'Microsoft Office',
    description: 'Lifetime online, phone & account-bind activation keys for Office 2019, 2021, 2024 & 365.',
    type: 'software',
    icon: '/assets/software-logos/office-2021-pro-plus-online.svg',
    itemCount: 7,
    totalStock: 350,
    slug: 'microsoft-office'
  },
  {
    id: 'b1000000-0000-4000-8000-000000000004',
    name: 'Microsoft Project',
    description: 'Genuine project planning and management license keys for Project 2019 and 2021.',
    type: 'software',
    icon: '/assets/software-logos/ms-project-2021-pro.svg',
    itemCount: 2,
    totalStock: 100,
    slug: 'microsoft-project'
  },
  {
    id: 'b1000000-0000-4000-8000-000000000005',
    name: 'Microsoft Visio',
    description: 'Professional diagramming and flowchart software lifetime keys for Visio 2019 and 2021.',
    type: 'software',
    icon: '/assets/software-logos/visio-pro-2021.svg',
    itemCount: 2,
    totalStock: 100,
    slug: 'microsoft-visio'
  },
  {
    id: 'b1000000-0000-4000-8000-000000000006',
    name: 'Microsoft Visual Studio',
    description: 'Enterprise developer IDE lifetime activation key for Visual Studio 2019 Professional.',
    type: 'software',
    icon: '/assets/software-logos/visual-studio-2019-pro.svg',
    itemCount: 1,
    totalStock: 50,
    slug: 'microsoft-visual-studio'
  },
  {
    id: 'b1000000-0000-4000-8000-000000000007',
    name: 'Windows Server',
    description: 'Standard lifetime server keys for Windows Server 2022 and Windows Server 2025.',
    type: 'software',
    icon: '/assets/software-logos/windows-server-2022-std.svg',
    itemCount: 2,
    totalStock: 100,
    slug: 'windows-server'
  },
  {
    id: 'b1000000-0000-4000-8000-000000000008',
    name: 'Business / Utility Software',
    description: 'Renewal Manager, Replacement Module, and Smart Quotation 1 User 1 Year business tools.',
    type: 'software',
    icon: '/assets/software-logos/smart-quotation-1u-1y.svg',
    itemCount: 3,
    totalStock: 150,
    slug: 'business-utility-software'
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  // =========================================================================
  // 1. ANTIVIRUS & INTERNET SECURITY (8)
  // =========================================================================
  {
    id: 'vc-qh-pro-1u-3y',
    name: 'Quick Heal Pro 1 User 3 Years',
    description: 'Quick Heal AntiVirus Pro 3-year protection license for 1 PC with instant key delivery.',
    longDescription: 'Protect your Windows PC against viruses, ransomware, spyware, and online threats for 3 full years with Quick Heal AntiVirus Pro (1 User / 3 Years). Includes real-time cloud scanning, DNAScan technology, and external drive protection.',
    category: 'software',
    brandCategory: 'Antivirus & Internet Security',
    price: 1199,
    originalPrice: 2499,
    image: '/assets/software-logos/quick-heal-pro-1u-3y.svg',
    rating: 4.9,
    reviewsCount: 312,
    stock: 50,
    specs: {
      'Category': 'Antivirus & Internet Security',
      'Users / Devices': '1 User (1 PC)',
      'Validity': '3 Years',
      'Delivery Mode': 'Instant Digital Key'
    },
    features: ['3 Years Validity', '1 User Protection', 'Instant Key Delivery'],
    licenseRequired: true,
    featured: true
  },
  {
    id: 'vc-qh-total-security',
    name: 'Quick Heal Total Security',
    description: 'Complete multi-layered ransomware, webcam, privacy, and internet protection by Quick Heal.',
    longDescription: 'Quick Heal Total Security safeguards your digital life with advanced anti-ransomware, Safe Banking, Parental Control, PC2Mobile Scan, and data theft protection for worry-free browsing and work.',
    category: 'software',
    brandCategory: 'Antivirus & Internet Security',
    price: 999,
    originalPrice: 1899,
    image: '/assets/software-logos/quick-heal-total-security.svg',
    rating: 4.9,
    reviewsCount: 418,
    stock: 50,
    specs: {
      'Category': 'Antivirus & Internet Security',
      'Edition': 'Total Security',
      'Platform': 'Windows / Multi-Shield',
      'Delivery Mode': 'Instant Digital Key'
    },
    features: ['Anti-Ransomware Shield', 'Safe Banking Guard', 'Instant Key Delivery'],
    licenseRequired: true,
    featured: true
  },
  {
    id: 'vc-qh-is-1u-1y',
    name: 'Quick Heal Internet Security 1 User 1 Year',
    description: 'Essential firewall, phishing guard, and safe browsing license for 1 User / 1 Year.',
    longDescription: 'Quick Heal Internet Security (1 User, 1 Year) secures online payments, blocks phishing websites, and protects email communication without slowing down your computer.',
    category: 'software',
    brandCategory: 'Antivirus & Internet Security',
    price: 599,
    originalPrice: 1199,
    image: '/assets/software-logos/quick-heal-is-1u-1y.svg',
    rating: 4.8,
    reviewsCount: 245,
    stock: 50,
    specs: {
      'Category': 'Antivirus & Internet Security',
      'Users / Devices': '1 User (1 PC)',
      'Validity': '1 Year',
      'Delivery Mode': 'Instant Digital Key'
    },
    features: ['1 Year Validity', '1 User Protection', 'Safe Banking Firewall'],
    licenseRequired: true
  },
  {
    id: 'vc-qh-is-2u-1y',
    name: 'Quick Heal Internet Security 2 Users 1 Year',
    description: 'Internet Security protection for 2 PCs with firewall, anti-phishing, and web guard for 1 Year.',
    longDescription: 'Protect two computers under a single Quick Heal Internet Security 2 Users 1 Year activation license. Ideal for home offices and dual-laptop setups.',
    category: 'software',
    brandCategory: 'Antivirus & Internet Security',
    price: 999,
    originalPrice: 1999,
    image: '/assets/software-logos/quick-heal-is-2u-1y.svg',
    rating: 4.8,
    reviewsCount: 164,
    stock: 50,
    specs: {
      'Category': 'Antivirus & Internet Security',
      'Users / Devices': '2 Users (2 PCs)',
      'Validity': '1 Year',
      'Delivery Mode': 'Instant Digital Key'
    },
    features: ['2 Users License', '1 Year Validity', 'Anti-Phishing Guard'],
    licenseRequired: true
  },
  {
    id: 'vc-qh-is-3u-1y',
    name: 'Quick Heal Internet Security 3 Users 1 Year',
    description: 'Multi-device Quick Heal Internet Security key covering 3 Users for 1 full year.',
    longDescription: 'Quick Heal Internet Security 3 Users 1 Year delivers active defense against malware, fraudulent links, and infected USB drives across 3 separate PCs.',
    category: 'software',
    brandCategory: 'Antivirus & Internet Security',
    price: 1399,
    originalPrice: 2799,
    image: '/assets/software-logos/quick-heal-is-3u-1y.svg',
    rating: 4.9,
    reviewsCount: 138,
    stock: 50,
    specs: {
      'Category': 'Antivirus & Internet Security',
      'Users / Devices': '3 Users (3 PCs)',
      'Validity': '1 Year',
      'Delivery Mode': 'Instant Digital Key'
    },
    features: ['3 Users License', '1 Year Validity', 'Cloud Web Security'],
    licenseRequired: true
  },
  {
    id: 'vc-k7-total-10u-3y',
    name: 'K7 Total Security 10 Users 3 Years',
    description: 'Ultra-fast multi-PC K7 Total Security enterprise pack for 10 Users valid for 3 Years.',
    longDescription: 'Designed for businesses, schools, and multi-system teams, K7 Total Security 10 Users 3 Years provides zero-lag antivirus protection, smart firewall, USB vaccination, and endpoint security.',
    category: 'software',
    brandCategory: 'Antivirus & Internet Security',
    price: 3999,
    originalPrice: 7999,
    image: '/assets/software-logos/k7-total-security-10u-3y.svg',
    rating: 4.9,
    reviewsCount: 97,
    stock: 50,
    specs: {
      'Category': 'Antivirus & Internet Security',
      'Users / Devices': '10 Users',
      'Validity': '3 Years',
      'Delivery Mode': 'Instant Digital Key'
    },
    features: ['10 Users Bulk Pack', '3 Years Validity', 'Zero-Lag Scanning'],
    licenseRequired: true,
    featured: true
  },
  {
    id: 'vc-guardian-net-secure-1u-1y',
    name: 'Guardian Net Secure 1 User 1 Year',
    description: 'Reliable antivirus, USB shield, and malware defense with Guardian Net Secure for 1 Year.',
    longDescription: 'Guardian Net Secure 1 User 1 Year keeps your Windows system clean and responsive with automated virus definition updates, email guard, and lightweight background scanning.',
    category: 'software',
    brandCategory: 'Antivirus & Internet Security',
    price: 499,
    originalPrice: 999,
    image: '/assets/software-logos/guardian-net-secure-1u-1y.svg',
    rating: 4.7,
    reviewsCount: 142,
    stock: 50,
    specs: {
      'Category': 'Antivirus & Internet Security',
      'Users / Devices': '1 User',
      'Validity': '1 Year',
      'Delivery Mode': 'Instant Digital Key'
    },
    features: ['1 Year Validity', 'USB & Malware Guard', 'Low Memory Footprint'],
    licenseRequired: true
  },
  {
    id: 'vc-guardian-is-1u-1y',
    name: 'Guardian Internet Security 1 User 1 Year',
    description: 'Web, firewall, and anti-spyware internet security license from Guardian for 1 User / 1 Year.',
    longDescription: 'Guardian Internet Security 1 User 1 Year defends against malicious downloads, network intrusions, and online scams with real-time internet protection.',
    category: 'software',
    brandCategory: 'Antivirus & Internet Security',
    price: 599,
    originalPrice: 1199,
    image: '/assets/software-logos/guardian-internet-security-1u-1y.svg',
    rating: 4.8,
    reviewsCount: 118,
    stock: 50,
    specs: {
      'Category': 'Antivirus & Internet Security',
      'Users / Devices': '1 User',
      'Validity': '1 Year',
      'Delivery Mode': 'Instant Digital Key'
    },
    features: ['1 Year Validity', 'Web Threat Shield', 'Instant Key Delivery'],
    licenseRequired: true
  },

  // =========================================================================
  // 2. WINDOWS & OPERATING SYSTEMS (4)
  // =========================================================================
  {
    id: 'vc-win10-pro-lifetime',
    name: 'Windows 10 Pro Lifetime Validity',
    description: 'Genuine lifetime retail activation key for Windows 10 Professional (64-bit / 32-bit).',
    longDescription: 'Activate Windows 10 Pro permanently with online verification. Unlocks BitLocker encryption, Remote Desktop host support, Hyper-V virtualization, and Group Policy controls.',
    category: 'software',
    brandCategory: 'Windows & Operating Systems',
    price: 999,
    originalPrice: 2499,
    image: '/assets/software-logos/windows-10-pro-lifetime.svg',
    rating: 4.9,
    reviewsCount: 685,
    stock: 50,
    specs: {
      'Category': 'Windows & Operating Systems',
      'License Type': 'Lifetime Validity',
      'Architecture': '32-bit / 64-bit',
      'Activation': 'Online Official Activation'
    },
    features: ['Lifetime Validity', 'BitLocker & Remote Desktop', 'GST Inclusive Support'],
    installerUrl: 'https://www.microsoft.com/software-download/windows10',
    licenseRequired: true,
    featured: true
  },
  {
    id: 'vc-win10-enterprise-lifetime',
    name: 'Windows 10 Enterprise Lifetime Validity',
    description: 'Genuine Windows 10 Enterprise lifetime license key engineered for corporate workstations.',
    longDescription: 'Windows 10 Enterprise offers enterprise-grade endpoint protection, Windows Defender Credential Guard, DirectAccess, and full organizational policy control with lifetime validity.',
    category: 'software',
    brandCategory: 'Windows & Operating Systems',
    price: 1299,
    originalPrice: 2999,
    image: '/assets/software-logos/windows-10-enterprise-lifetime.svg',
    rating: 4.8,
    reviewsCount: 214,
    stock: 50,
    specs: {
      'Category': 'Windows & Operating Systems',
      'License Type': 'Enterprise Lifetime Validity',
      'Architecture': '64-bit',
      'Activation': 'Online Activation'
    },
    features: ['Lifetime Validity', 'Enterprise Security Suite', 'Instant Key Dispatch'],
    installerUrl: 'https://www.microsoft.com/software-download/windows10',
    licenseRequired: true
  },
  {
    id: 'vc-win11-pro-lifetime',
    name: 'Windows 11 Pro Lifetime Validity',
    description: 'Authentic lifetime activation key for Microsoft Windows 11 Professional.',
    longDescription: 'Upgrade to Windows 11 Pro with genuine lifetime activation. Features modern productivity snapping, BitLocker encryption, Azure AD integration, and official Windows Updates.',
    category: 'software',
    brandCategory: 'Windows & Operating Systems',
    price: 1299,
    originalPrice: 2999,
    image: '/assets/software-logos/windows-11-pro-lifetime.svg',
    rating: 4.9,
    reviewsCount: 940,
    stock: 50,
    specs: {
      'Category': 'Windows & Operating Systems',
      'License Type': 'Lifetime Validity',
      'Architecture': '64-bit',
      'Activation': 'Online Official Activation'
    },
    features: ['Lifetime Validity', 'Official Windows Updates', 'Instant Key Delivery'],
    installerUrl: 'https://www.microsoft.com/software-download/windows11',
    licenseRequired: true,
    featured: true
  },
  {
    id: 'vc-win11-enterprise-lifetime',
    name: 'Windows 11 Enterprise Lifetime Validity',
    description: 'Enterprise-ready Windows 11 lifetime license key with advanced security & deployment control.',
    longDescription: 'Get Windows 11 Enterprise Lifetime Validity for corporate desktops and IT infrastructure. Includes hardware-isolated security, AppLocker, and full enterprise management features.',
    category: 'software',
    brandCategory: 'Windows & Operating Systems',
    price: 1599,
    originalPrice: 3499,
    image: '/assets/software-logos/windows-11-enterprise-lifetime.svg',
    rating: 4.9,
    reviewsCount: 189,
    stock: 50,
    specs: {
      'Category': 'Windows & Operating Systems',
      'License Type': 'Enterprise Lifetime Validity',
      'Architecture': '64-bit',
      'Activation': 'Online Activation'
    },
    features: ['Lifetime Validity', 'Corporate Security Features', 'Instant Key Dispatch'],
    installerUrl: 'https://www.microsoft.com/software-download/windows11',
    licenseRequired: true
  },

  // =========================================================================
  // 3. MICROSOFT OFFICE (7)
  // =========================================================================
  {
    id: 'vc-office-2019-online',
    name: 'Office Prof. Plus 2019 Online Activation (Lifetime)',
    description: 'Lifetime online activation key for Microsoft Office Professional Plus 2019 on Windows.',
    longDescription: 'Activate Microsoft Office 2019 Professional Plus directly online with one-time lifetime validity. Includes Word, Excel, PowerPoint, Outlook, Access, Publisher, and OneNote.',
    category: 'software',
    brandCategory: 'Microsoft Office',
    price: 1499,
    originalPrice: 3499,
    image: '/assets/software-logos/office-2019-pro-plus-online.svg',
    rating: 4.8,
    reviewsCount: 510,
    stock: 50,
    specs: {
      'Category': 'Microsoft Office',
      'Activation Mode': 'Online Activation',
      'Validity': 'Lifetime',
      'Supported OS': 'Windows 10 / 11'
    },
    features: ['Online Activation', 'Lifetime Validity', 'Complete Office Suite'],
    installerUrl: 'https://setup.office.com/',
    licenseRequired: true
  },
  {
    id: 'vc-office-2021-online',
    name: 'Office Prof. Plus 2021 Online Activation (Lifetime)',
    description: 'Authentic lifetime online activation key for Microsoft Office 2021 Professional Plus.',
    longDescription: 'Seamless online activation for Office 2021 Professional Plus with lifetime validity. Includes classic desktop Word, Excel, PowerPoint, Outlook, Access, and Publisher.',
    category: 'software',
    brandCategory: 'Microsoft Office',
    price: 1999,
    originalPrice: 4499,
    image: '/assets/software-logos/office-2021-pro-plus-online.svg',
    rating: 4.9,
    reviewsCount: 740,
    stock: 50,
    specs: {
      'Category': 'Microsoft Office',
      'Activation Mode': 'Online Activation',
      'Validity': 'Lifetime',
      'Supported OS': 'Windows 10 / 11'
    },
    features: ['Online Activation', 'Lifetime Validity', 'No Recurring Fees'],
    installerUrl: 'https://setup.office.com/',
    licenseRequired: true,
    featured: true
  },
  {
    id: 'vc-office-2021-phone',
    name: 'Office Prof. Plus 2021 Phone Activation (Lifetime)',
    description: 'Economical lifetime phone activation key for Microsoft Office 2021 Professional Plus.',
    longDescription: 'Genuine Microsoft Office 2021 Professional Plus license key activated through standard Microsoft telephone verification (CID) with permanent lifetime validity on 1 PC.',
    category: 'software',
    brandCategory: 'Microsoft Office',
    price: 1499,
    originalPrice: 3499,
    image: '/assets/software-logos/office-2021-pro-plus-phone.svg',
    rating: 4.8,
    reviewsCount: 385,
    stock: 50,
    specs: {
      'Category': 'Microsoft Office',
      'Activation Mode': 'Phone Activation (CID)',
      'Validity': 'Lifetime',
      'Supported OS': 'Windows 10 / 11'
    },
    features: ['Phone Activation Support', 'Lifetime Validity', 'Full Office Apps'],
    installerUrl: 'https://setup.office.com/',
    licenseRequired: true
  },
  {
    id: 'vc-office-2021-bind',
    name: 'Office Prof. Plus 2021 Bind Key 1 PC Lifetime',
    description: 'Microsoft account-bound Office 2021 Professional Plus key for 1 PC with lifetime validity.',
    longDescription: 'Bind your Office Professional Plus 2021 license key directly to your Microsoft account via setup.office.com for effortless re-installation after formatting or upgrading your PC.',
    category: 'software',
    brandCategory: 'Microsoft Office',
    price: 2999,
    originalPrice: 5999,
    image: '/assets/software-logos/office-2021-pro-plus-bind.svg',
    rating: 4.9,
    reviewsCount: 260,
    stock: 50,
    specs: {
      'Category': 'Microsoft Office',
      'Activation Mode': 'Microsoft Account Bind',
      'Validity': '1 PC Lifetime',
      'Supported OS': 'Windows 10 / 11'
    },
    features: ['Binds to MS Account', 'Transferable License', '1 PC Lifetime'],
    installerUrl: 'https://setup.office.com/',
    licenseRequired: true
  },
  {
    id: 'vc-office-2024-hb',
    name: 'Office Home & Business 2024 1 Device (Windows/Mac)',
    description: 'Official Office Home & Business 2024 license for 1 Windows PC or Mac device.',
    longDescription: 'Modernized productivity for Word, Excel, PowerPoint, Outlook, and OneNote with Microsoft Office Home & Business 2024, compatible with either 1 Windows PC or 1 macOS computer.',
    category: 'software',
    brandCategory: 'Microsoft Office',
    price: 3999,
    originalPrice: 7999,
    image: '/assets/software-logos/office-2024-home-business.svg',
    rating: 4.9,
    reviewsCount: 195,
    stock: 50,
    specs: {
      'Category': 'Microsoft Office',
      'Devices': '1 Device (Windows or Mac)',
      'Edition': 'Home & Business 2024',
      'Activation': 'Account Bind'
    },
    features: ['Windows & Mac Compatible', 'Word, Excel, PPT, Outlook', '2024 Latest Release'],
    installerUrl: 'https://setup.office.com/',
    licenseRequired: true,
    featured: true
  },
  {
    id: 'vc-office-2021-hb-mac',
    name: 'Office 21 Home & Business (Mac) Bind Key 1 Device (Lifetime)',
    description: 'Dedicated macOS Microsoft Office 2021 Home & Business account bind key for 1 Mac.',
    longDescription: 'Genuine Microsoft Office 2021 Home & Business key built specifically for MacBook, iMac, and Mac Mini. Links to your Microsoft account for permanent lifetime activation on 1 Mac device.',
    category: 'software',
    brandCategory: 'Microsoft Office',
    price: 3499,
    originalPrice: 6999,
    image: '/assets/software-logos/office-2021-hb-mac-bind.svg',
    rating: 4.8,
    reviewsCount: 156,
    stock: 50,
    specs: {
      'Category': 'Microsoft Office',
      'Platform': 'macOS',
      'Activation Mode': 'Bind Key (1 Device)',
      'Validity': 'Lifetime'
    },
    features: ['Apple Silicon & Intel Ready', 'Binds to MS Account', '1 Mac Lifetime'],
    installerUrl: 'https://setup.office.com/',
    licenseRequired: true
  },
  {
    id: 'vc-office-365-5dev-1y',
    name: 'Office 365 (Windows/MAC/Android/iPad) 5 Devices - 1 Year',
    description: 'Cross-platform Microsoft Office 365 subscription covering 5 devices for 1 full year.',
    longDescription: 'Work seamlessly across Windows, Mac, Android, and iPad on up to 5 devices with Office 365 1-Year Subscription. Always receive the newest Office updates and cloud features.',
    category: 'software',
    brandCategory: 'Microsoft Office',
    price: 1299,
    originalPrice: 2999,
    image: '/assets/software-logos/office-365-5-devices-1y.svg',
    rating: 4.8,
    reviewsCount: 310,
    stock: 50,
    specs: {
      'Category': 'Microsoft Office',
      'Devices': 'Up to 5 Devices',
      'Validity': '1 Year',
      'Platforms': 'Windows / Mac / Android / iPad'
    },
    features: ['5 Devices Simultaneously', 'All OS Platforms', '1 Year Validity'],
    installerUrl: 'https://setup.office.com/',
    licenseRequired: true
  },

  // =========================================================================
  // 4. MICROSOFT PROJECT (2)
  // =========================================================================
  {
    id: 'vc-project-2019',
    name: 'Microsoft Project Professional 2019 Key',
    description: 'Genuine digital activation key for Microsoft Project Professional 2019.',
    longDescription: 'Plan schedules, allocate budgets, track critical paths, and collaborate on project portfolios with Microsoft Project Professional 2019 genuine activation key.',
    category: 'software',
    brandCategory: 'Microsoft Project',
    price: 1999,
    originalPrice: 4499,
    image: '/assets/software-logos/ms-project-2019-pro.svg',
    rating: 4.8,
    reviewsCount: 165,
    stock: 50,
    specs: {
      'Category': 'Microsoft Project',
      'Edition': 'Professional 2019',
      'Supported OS': 'Windows 10 / 11',
      'Delivery Mode': 'Instant Digital Key'
    },
    features: ['Gantt Charts & Timelines', 'Online Activation', 'Instant Delivery'],
    licenseRequired: true
  },
  {
    id: 'vc-project-2021',
    name: 'Microsoft Project Professional 2021 Key',
    description: 'Genuine lifetime activation key for Microsoft Project Professional 2021.',
    longDescription: 'Stay on top of complex enterprise schedules and resource workloads using Microsoft Project Professional 2021 with automated scheduling and built-in reporting templates.',
    category: 'software',
    brandCategory: 'Microsoft Project',
    price: 2499,
    originalPrice: 5499,
    image: '/assets/software-logos/ms-project-2021-pro.svg',
    rating: 4.9,
    reviewsCount: 215,
    stock: 50,
    specs: {
      'Category': 'Microsoft Project',
      'Edition': 'Professional 2021',
      'Supported OS': 'Windows 10 / 11',
      'Delivery Mode': 'Instant Digital Key'
    },
    features: ['Resource Management', 'Timesheets & Scheduling', 'Online Activation'],
    licenseRequired: true,
    featured: true
  },

  // =========================================================================
  // 5. MICROSOFT VISIO (2)
  // =========================================================================
  {
    id: 'vc-visio-2019',
    name: 'Visio Professional 2019 Lifetime Validity',
    description: 'Lifetime digital activation key for Microsoft Visio Professional 2019.',
    longDescription: 'Create crisp technical diagrams, network maps, floor plans, and process flowcharts with Microsoft Visio Professional 2019 Lifetime Validity key.',
    category: 'software',
    brandCategory: 'Microsoft Visio',
    price: 1999,
    originalPrice: 4499,
    image: '/assets/software-logos/visio-pro-2019.svg',
    rating: 4.8,
    reviewsCount: 142,
    stock: 50,
    specs: {
      'Category': 'Microsoft Visio',
      'Edition': 'Professional 2019',
      'Validity': 'Lifetime',
      'Supported OS': 'Windows 10 / 11'
    },
    features: ['Lifetime Validity', 'Rich Stencils & Shapes', 'Instant Key Delivery'],
    licenseRequired: true
  },
  {
    id: 'vc-visio-2021',
    name: 'Visio Professional 2021 Lifetime Validity',
    description: 'Lifetime digital activation key for Microsoft Visio Professional 2021.',
    longDescription: 'Visualize architecture, UML diagrams, AWS/Azure stencils, and organizational charts with Microsoft Visio Professional 2021 Lifetime Validity.',
    category: 'software',
    brandCategory: 'Microsoft Visio',
    price: 2499,
    originalPrice: 5499,
    image: '/assets/software-logos/visio-pro-2021.svg',
    rating: 4.9,
    reviewsCount: 184,
    stock: 50,
    specs: {
      'Category': 'Microsoft Visio',
      'Edition': 'Professional 2021',
      'Validity': 'Lifetime',
      'Supported OS': 'Windows 10 / 11'
    },
    features: ['Lifetime Validity', 'UML & Cloud Templates', 'Instant Key Delivery'],
    licenseRequired: true,
    featured: true
  },

  // =========================================================================
  // 6. MICROSOFT VISUAL STUDIO (1)
  // =========================================================================
  {
    id: 'vc-vs-2019-pro',
    name: 'Visual Studio 2019 Professional Lifetime Validity',
    description: 'Genuine lifetime activation key for Microsoft Visual Studio 2019 Professional IDE.',
    longDescription: 'Empower software developers and engineering teams with Visual Studio 2019 Professional. Features IntelliCode, advanced debugging, Live Share collaboration, and Git tools with lifetime validity.',
    category: 'software',
    brandCategory: 'Microsoft Visual Studio',
    price: 2999,
    originalPrice: 6499,
    image: '/assets/software-logos/visual-studio-2019-pro.svg',
    rating: 4.9,
    reviewsCount: 173,
    stock: 50,
    specs: {
      'Category': 'Microsoft Visual Studio',
      'Edition': '2019 Professional',
      'Validity': 'Lifetime',
      'Supported OS': 'Windows 10 / 11'
    },
    features: ['Lifetime Validity', 'Pro IDE & Debugging Tools', 'Instant Key Delivery'],
    licenseRequired: true,
    featured: true
  },

  // =========================================================================
  // 7. WINDOWS SERVER (2)
  // =========================================================================
  {
    id: 'vc-server-2022-std',
    name: 'Windows Server 2022 Standard Lifetime Key',
    description: 'Genuine Windows Server 2022 Standard edition lifetime activation key.',
    longDescription: 'Deploy reliable enterprise infrastructure and SQL workloads on Windows Server 2022 Standard with Secured-core server protection, Azure hybrid flexibility, and lifetime key validity.',
    category: 'software',
    brandCategory: 'Windows Server',
    price: 3499,
    originalPrice: 7499,
    image: '/assets/software-logos/windows-server-2022-std.svg',
    rating: 4.9,
    reviewsCount: 158,
    stock: 50,
    specs: {
      'Category': 'Windows Server',
      'Edition': '2022 Standard',
      'Validity': 'Lifetime Key',
      'Activation': 'Online Activation'
    },
    features: ['Lifetime Server Key', 'Multi-Layer Security', 'Instant Digital Delivery'],
    licenseRequired: true
  },
  {
    id: 'vc-server-2025-std',
    name: 'Windows Server 2025 Standard Lifetime Key',
    description: 'Next-generation Windows Server 2025 Standard edition lifetime activation key.',
    longDescription: 'Upgrade enterprise servers to Windows Server 2025 Standard. Built for hotpatching, Active Directory improvements, NVMe performance gains, and modern hybrid clouds with lifetime validity.',
    category: 'software',
    brandCategory: 'Windows Server',
    price: 4499,
    originalPrice: 9499,
    image: '/assets/software-logos/windows-server-2025-std.svg',
    rating: 4.9,
    reviewsCount: 129,
    stock: 50,
    specs: {
      'Category': 'Windows Server',
      'Edition': '2025 Standard',
      'Validity': 'Lifetime Key',
      'Activation': 'Online Activation'
    },
    features: ['Latest 2025 Release', 'Lifetime Server Key', 'Enterprise Ready'],
    licenseRequired: true,
    featured: true
  },

  // =========================================================================
  // 8. BUSINESS / UTILITY SOFTWARE (3)
  // =========================================================================
  {
    id: 'vc-renewal-manager-1u-1y',
    name: 'Renewal Manager 1 User 1 Year',
    description: 'Automated customer subscription, AMC, and license expiry tracker for 1 User (1 Year).',
    longDescription: 'Never miss an antivirus, AMC, domain, or software license renewal again. Renewal Manager 1 User 1 Year tracks upcoming customer expiries, sends reminders, and streamlines repeat billing.',
    category: 'software',
    brandCategory: 'Business / Utility Software',
    price: 1499,
    originalPrice: 2999,
    image: '/assets/software-logos/renewal-manager-1u-1y.svg',
    rating: 4.9,
    reviewsCount: 94,
    stock: 50,
    specs: {
      'Category': 'Business / Utility Software',
      'Users': '1 User',
      'Validity': '1 Year',
      'Delivery Mode': 'Digital Activation'
    },
    features: ['Automated Expiry Alerts', '1 User / 1 Year', 'Dedicated Support'],
    licenseRequired: true,
    featured: true
  },
  {
    id: 'vc-replacement-module-1u-1y',
    name: 'Replacement Module 1 User 1 Year',
    description: 'Warranty RMA, serial replacement, and service desk tracking software for 1 User / 1 Year.',
    longDescription: 'Manage customer warranty replacements, vendor RMA dispatches, serial number logs, and repair job statuses seamlessly using Replacement Module 1 User 1 Year.',
    category: 'software',
    brandCategory: 'Business / Utility Software',
    price: 1499,
    originalPrice: 2999,
    image: '/assets/software-logos/replacement-module-1u-1y.svg',
    rating: 4.8,
    reviewsCount: 76,
    stock: 50,
    specs: {
      'Category': 'Business / Utility Software',
      'Users': '1 User',
      'Validity': '1 Year',
      'Delivery Mode': 'Digital Activation'
    },
    features: ['RMA & Serial Tracking', '1 User / 1 Year', 'Vendor Claim Logs'],
    licenseRequired: true
  },
  {
    id: 'vc-smart-quotation-1u-1y',
    name: 'Smart Quotation 1 User 1 Year',
    description: 'Fast professional GST quotation, proforma invoice, and estimate generator (1 User / 1 Year).',
    longDescription: 'Generate polished PDF quotations, itemized PC/software estimates, and instant WhatsApp/email client proposals in seconds with Smart Quotation 1 User 1 Year.',
    category: 'software',
    brandCategory: 'Business / Utility Software',
    price: 1999,
    originalPrice: 3999,
    image: '/assets/software-logos/smart-quotation-1u-1y.svg',
    rating: 4.9,
    reviewsCount: 112,
    stock: 50,
    specs: {
      'Category': 'Business / Utility Software',
      'Users': '1 User',
      'Validity': '1 Year',
      'Delivery Mode': 'Digital Activation'
    },
    features: ['Instant PDF Quotations', '1 User / 1 Year', 'GST Ready Templates'],
    licenseRequired: true,
    featured: true
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: 'VEERA20',
    discountType: 'percentage',
    value: 20,
    minSpend: 1500.00,
    expiryDate: '2026-12-31',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    usageLimit: 500,
    active: true,
    usageCount: 0
  },
  {
    code: 'SAVER10',
    discountType: 'percentage',
    value: 10,
    minSpend: 500.00,
    expiryDate: '2026-12-31',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    usageLimit: 500,
    active: true,
    usageCount: 0
  }
];

export const INITIAL_BANNERS: PromoBanner[] = [
  {
    id: 'banner-1',
    title: 'Authentic Software License Keys',
    subtitle: 'Genuine Antivirus, Windows OS, Microsoft Office, Server & Business Utility Software.',
    image: '',
    linkText: 'Shop Software Licenses',
    active: true,
    themeColor: 'from-slate-900 to-indigo-950 text-white'
  },
  {
    id: 'banner-2',
    title: 'Antivirus & Internet Security',
    subtitle: 'Safeguard your PCs with genuine Quick Heal, K7 Total Security, and Guardian licenses.',
    image: '',
    linkText: 'Explore Antivirus Software',
    active: true,
    themeColor: 'from-neutral-900 to-emerald-950 text-emerald-100'
  }
];

export const INITIAL_LICENSE_KEYS: LicenseKey[] = [
  { id: 'lk-win11-1', productId: 'vc-win11-pro-lifetime', productName: 'Windows 11 Pro Lifetime Validity', key: 'W269N-WFGWX-YVC9B-4J6C9-T83GX', status: 'available' },
  { id: 'lk-win10-1', productId: 'vc-win10-pro-lifetime', productName: 'Windows 10 Pro Lifetime Validity', key: 'VK7JG-NPHTM-C97JM-9MPGT-3V66T', status: 'available' },
  { id: 'lk-off21-1', productId: 'vc-office-2021-online', productName: 'Office Prof. Plus 2021 Online Activation (Lifetime)', key: 'MT7YN-8D9MJ-KMJVX-6MWKP-F7R4D', status: 'available' }
];
