import bcrypt from 'bcryptjs';
import {
  WebsiteData,
  UserData,
  PageSectionData,
  NoticeData,
  OfficialData,
  SchemeData,
  ServiceData,
  GalleryItemData,
  FacilityData,
} from '@/types';
import { ALL_MODULES, DEFAULT_WEBSITE_ADMIN_MODULES } from './modules';
import {
  RENGEPAR_FACILITIES,
  RENGEPAR_GALLERY,
  RENGEPAR_NOTICES,
  RENGEPAR_OFFICIALS,
  RENGEPAR_SCHEMES,
  RENGEPAR_SERVICES,
  RENGEPAR_SITE_CODE,
  RENGEPAR_WEBSITE,
  buildRengeparSections,
} from './seedRengepar';

// Password hash for 'admin123'
const DEFAULT_PASSWORD_HASH = bcrypt.hashSync('admin123', 10);

export const SEED_WEBSITES: WebsiteData[] = [
  {
    name: 'Gram Panchayat Gankhaira',
    marathiName: 'ग्रामपंचायत गणखैरा',
    siteCode: 'gpgankhaira',
    domain: 'gpgankhaira.in',
    district: 'Gondia',
    taluka: 'Goregaon',
    state: 'Maharashtra',
    pincode: '441801',
    lgdCode: '182940',
    contactEmail: 'gankhaira3505@epanchayat.gov.in',
    contactPhone: '9673371624',
    officeAddress: {
      en: 'At. Po. Gankhaira, Taluka Goregaon, District Gondia, Maharashtra',
      mr: 'मु. पो. गणखैरा, ता. गोरेगाव, जि. गोंदिया, महाराष्ट्र',
    },
    logoUrl: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=160&auto=format&fit=crop&q=80',
    emblemUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Emblem_of_India.svg/300px-Emblem_of_India.svg.png',
    bannerUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102999/village1_fu6cin.jpg',
    socialLinks: {
      facebook: 'https://facebook.com/gpgankhaira',
      twitter: 'https://twitter.com/gpgankhaira',
      youtube: 'https://youtube.com/@gpgankhaira',
      whatsapp: '919673371624',
    },
    isActive: true,
  },
  {
    name: 'Gram Panchayat Katangi(Bk)',
    marathiName: 'ग्रामपंचायत कार्यालय कटंगी(बु)',
    siteCode: 'gpkatangi',
    domain: 'gpkatangi.in',
    district: 'Gondia',
    taluka: 'Goregaon',
    state: 'Maharashtra',
    pincode: '441807',
    lgdCode: '183505',
    contactEmail: 'katangi3505@gmail.com',
    contactPhone: '7499075169',
    officeAddress: {
      en: 'Gram Panchayat Office Katangi(Bk), Tal. Goregaon, Dist. Gondia, Maharashtra - 441807',
      mr: 'ग्रामपंचायत कार्यालय कटंगी(बु), ता. गोरेगाव, जि. गोंदिया, महाराष्ट्र - ४४१८०७',
    },
    logoUrl: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=160&auto=format&fit=crop&q=80',
    emblemUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Emblem_of_India.svg/300px-Emblem_of_India.svg.png',
    bannerUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111551/village1_afbr75.jpg',
    socialLinks: {
      facebook: 'https://facebook.com/gpkatangi',
      twitter: 'https://twitter.com/gpkatangi',
      youtube: 'https://youtube.com/@gpkatangi',
      whatsapp: '917499075169',
    },
    isActive: true,
  },
  RENGEPAR_WEBSITE,
];

export const SEED_USERS: UserData[] = [
  {
    name: 'Super Administrator',
    username: 'superadmin',
    email: 'superadmin@pecsa.in',
    password: DEFAULT_PASSWORD_HASH,
    role: 'superadmin',
    designationLabel: 'Super Admin',
    allowedModules: ALL_MODULES.map((m) => m.key),
    siteCode: null,
    phone: '+91 99999 99999',
    isActive: true,
  },
  {
    name: 'Gankhaira Panchayat Admin',
    username: 'admin_gankhaira',
    email: 'gankhaira3505@epanchayat.gov.in',
    password: DEFAULT_PASSWORD_HASH,
    role: 'admin',
    designationLabel: 'Website Admin',
    allowedModules: [...DEFAULT_WEBSITE_ADMIN_MODULES],
    siteCode: 'gpgankhaira',
    phone: '9673371624',
    isActive: true,
  },
  {
    name: 'Katangi Panchayat Admin',
    username: 'admin_katangi',
    email: 'katangi3505@gmail.com',
    password: DEFAULT_PASSWORD_HASH,
    role: 'admin',
    designationLabel: 'Website Admin',
    allowedModules: [...DEFAULT_WEBSITE_ADMIN_MODULES],
    siteCode: 'gpkatangi',
    phone: '7499075169',
    isActive: true,
  },
  {
    name: 'Rengepar/D. Panchayat Admin',
    username: 'admin_rengepar',
    email: 'gprenged@gmail.com',
    password: DEFAULT_PASSWORD_HASH,
    role: 'admin',
    designationLabel: 'Website Admin',
    allowedModules: [...DEFAULT_WEBSITE_ADMIN_MODULES],
    siteCode: RENGEPAR_SITE_CODE,
    phone: '8605817025',
    isActive: true,
  },
];

export const generateDefaultSections = (siteCode: string): PageSectionData[] => {
  if (siteCode.toLowerCase() === RENGEPAR_SITE_CODE) {
    return buildRengeparSections(RENGEPAR_SITE_CODE);
  }
  const isKatangi = siteCode === 'gpkatangi';
  const villageEn = isKatangi ? 'Katangi(Bk)' : 'Gankhaira';
  const villageMr = isKatangi ? 'कटंगी(बु)' : 'गणखैरा';

  return [
    /* ================= HOME PAGE SECTIONS ================= */
    {
      siteCode,
      page: 'home',
      sectionKey: 'hero',
      name: 'Hero Banner Section',
      title: {
        en: isKatangi ? 'Gram Panchayat Office Katangi(Bk)' : 'Gram Panchayat Gankhaira',
        mr: isKatangi ? 'ग्रामपंचायत कार्यालय कटंगी(बु)' : 'ग्रामपंचायत गणखैरा',
      },
      subtitle: {
        en: isKatangi
          ? 'Service, Development & Progress of Our Village'
          : 'A Symbol of Development, Unity and Progress',
        mr: isKatangi
          ? 'आमच्या गावाची सेवा, विकास आणि प्रगती'
          : 'विकास, एकोपा आणि प्रगतीचं प्रतीक',
      },
      description: {
        en: isKatangi
          ? 'All decisions, development works, government schemes and citizen services of the Gram Panchayat — now available at one click!'
          : 'Taluka Goregaon, District Gondia, Maharashtra State',
        mr: isKatangi
          ? 'आता ग्रामपंचायतीचे सर्व निर्णय, विकास कामे, शासकीय योजना आणि नागरिक सेवा — सर्व काही एका क्लिकवर उपलब्ध!'
          : 'तालुका गोरेगाव, जिल्हा गोंदिया, महाराष्ट्र राज्य',
      },
      content: {
        en: isKatangi
          ? 'Our vision is to build a clean, educated, capable and self-reliant village.'
          : 'Serving our village, development and progress is our goal. We are committed to providing excellent services to all citizens under Digital India.',
        mr: isKatangi
          ? 'स्वच्छ, सुशिक्षित, सक्षम व स्वावलंबी गाव निर्माण करणे हाच आमचा दृष्टीकोन आहे.'
          : 'आमच्या गावाची सेवा, विकास आणि प्रगती हेच आमचे ध्येय आहे. डिजिटल इंडिया अंतर्गत सर्व नागरिकांना उत्तम सेवा देण्यासाठी आम्ही कटिबद्ध आहोत.',
      },
      media: [
        {
          url: isKatangi
            ? 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111551/village1_afbr75.jpg'
            : 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102999/village1_fu6cin.jpg',
          type: 'image',
          alt: `${villageEn} Gram Panchayat Banner`,
          caption: {
            en: `View of Gram Panchayat ${villageEn}`,
            mr: `ग्रामपंचायत ${villageMr} चे दृश्य`,
          },
        },
      ],
      data: {
        primaryBtnText: { en: isKatangi ? 'Learn More' : 'View Services', mr: isKatangi ? 'अधिक जाणून घ्या' : 'सेवा पहा' },
        primaryBtnLink: isKatangi ? '/about' : '/services',
        secondaryBtnText: { en: 'Contact Us', mr: 'संपर्क करा' },
        secondaryBtnLink: '/contact',
        badgeText: {
          en: 'Taluka Goregaon, District Gondia, Maharashtra',
          mr: 'तालुका गोरेगाव, जिल्हा गोंदिया, महाराष्ट्र',
        },
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'home',
      sectionKey: 'ticker',
      name: 'Breaking News Ticker',
      title: {
        en: 'Latest Notices',
        mr: 'नवीनतम सूचना',
      },
      subtitle: {
        en: 'Live updates from the Gram Panchayat Secretariat',
        mr: 'ग्रामपंचायत सचिवालयाकडून थेट अपडेट्स',
      },
      content: {
        en: 'Gram Sabha will be held on 20 March at 11 AM at the Gram Panchayat Office. All citizens are requested to attend.',
        mr: 'ग्रामसभा दिनांक २० रोजी सकाळी ११ वाजता ग्रामपंचायत कार्यालयात भरविण्यात येणार आहे. सर्व नागरिकांनी उपस्थित राहावे.',
      },
      data: {
        speed: 25,
        badgeLabel: { en: 'IMPORTANT', mr: 'महत्त्वाचे' },
      },
      order: 2,
      isVisible: true,
    },
    {
      siteCode,
      page: 'home',
      sectionKey: 'stats',
      name: 'Village Key Statistics',
      title: {
        en: isKatangi ? 'Katangi(Bk) Village Statistics' : 'Gankhaira Village Statistics',
        mr: isKatangi ? 'कटंगी(बु) गावाची आकडेवारी' : 'गणखैरा गावाची आकडेवारी',
      },
      subtitle: {
        en: 'Demographic, geographic, and village development statistics',
        mr: 'आमच्या गावाची लोकसंख्या, क्षेत्रफळ आणि विकास सुविधांची संपूर्ण माहिती',
      },
      content: {
        en: isKatangi
          ? 'Established 01/04/1959 • 2,117 Voters • 653 Farmers • 362.73 Ha Cultivation Area • 54 Women SHGs • 395 PMAY Beneficiaries'
          : 'Established 1948 • 2,396 Voters • 538 Farmers • 46 Women SHGs • 250 Housing Beneficiaries • 233 Water Connections',
        mr: isKatangi
          ? 'स्थापना ०१/०४/१९५९ • २,११७ मतदार • ६५३ शेतकरी • ३६२.७३ हेक्टर लागवड क्षेत्र • ५४ महिला बचत गट • ३९५ घरकुल लाभार्थी'
          : 'स्थापना १९४८ • २,३९६ मतदार • ५३८ शेतकरी • ४६ महिला स्वयंसहाय्य गट • २५० घरकुल लाभार्थी • २३३ पाणीपुरवठा कनेक्शन',
      },
      data: {
        stats: isKatangi
          ? [
              { key: 'area', label: { en: 'Total Area', mr: 'एकूण क्षेत्रफळ' }, value: '851.98', unit: { en: 'Hectares', mr: 'हेक्टर' }, icon: 'Map' },
              { key: 'population', label: { en: 'Total Population (2011)', mr: 'एकूण लोकसंख्या (२०११)' }, value: '2,643', unit: { en: 'People', mr: 'व्यक्ती' }, icon: 'Users' },
              { key: 'families', label: { en: 'Total Families', mr: 'एकूण कुटुंबे' }, value: '584', unit: { en: 'Families', mr: 'कुटुंबे' }, icon: 'Home' },
              { key: 'male', label: { en: 'Male Population', mr: 'पुरुष लोकसंख्या' }, value: '1,324', unit: { en: 'Men', mr: 'पुरुष' }, icon: 'Users' },
              { key: 'female', label: { en: 'Female Population', mr: 'महिला लोकसंख्या' }, value: '1,319', unit: { en: 'Women', mr: 'महिला' }, icon: 'Users' },
              { key: 'literacy', label: { en: 'Literacy Rate', mr: 'साक्षरता दर' }, value: '98%', unit: { en: 'Percent', mr: 'टक्के' }, icon: 'Award' },
              { key: 'voters', label: { en: 'Voters', mr: 'मतदार संख्या' }, value: '2,117', unit: { en: 'Voters', mr: 'मतदार' }, icon: 'Users' },
              { key: 'farmers', label: { en: 'Farmers', mr: 'शेतकरी संख्या' }, value: '653', unit: { en: 'Farmers', mr: 'शेतकरी' }, icon: 'Wheat' },
            ]
          : [
              { key: 'area', label: { en: 'Total Area', mr: 'एकूण क्षेत्रफळ' }, value: '484.13', unit: { en: 'Hectares', mr: 'हेक्टर' }, icon: 'Map' },
              { key: 'population', label: { en: 'Total Population', mr: 'एकूण लोकसंख्या' }, value: '2,642', unit: { en: 'Population', mr: 'लोकसंख्या' }, icon: 'Users' },
              { key: 'families', label: { en: 'Total Families', mr: 'एकूण कुटुंबे' }, value: '594', unit: { en: 'Houses', mr: 'घरे' }, icon: 'Home' },
              { key: 'male', label: { en: 'Male Population', mr: 'पुरुष लोकसंख्या' }, value: '1,337', unit: { en: 'Men', mr: 'पुरुष' }, icon: 'Users' },
              { key: 'female', label: { en: 'Female Population', mr: 'महिला लोकसंख्या' }, value: '1,305', unit: { en: 'Women', mr: 'महिला' }, icon: 'Users' },
              { key: 'wards', label: { en: 'Number of Wards', mr: 'प्रभाग संख्या' }, value: '3', unit: { en: 'Wards', mr: 'वॉर्ड्स' }, icon: 'Building' },
              { key: 'schools', label: { en: 'Educational Institutions', mr: 'शैक्षणिक संस्था' }, value: '2', unit: { en: 'Schools', mr: 'शाळा' }, icon: 'GraduationCap' },
              { key: 'waterSources', label: { en: 'Water Sources', mr: 'पाणी स्त्रोत' }, value: '5', unit: { en: 'Handpumps', mr: 'हातपंप' }, icon: 'Droplets' },
            ],
      },
      order: 3,
      isVisible: true,
    },
    {
      siteCode,
      page: 'home',
      sectionKey: 'leadership_desk',
      name: 'Leadership Desk (Sarpanch & Officer)',
      title: {
        en: 'Panchayat Officials',
        mr: 'ग्रामपंचायत पदाधिकारी',
      },
      subtitle: {
        en: 'Officials dedicated to the development of our village',
        mr: 'आमच्या गावाच्या विकासासाठी समर्पित असलेले पदाधिकारी',
      },
      content: {
        en: isKatangi
          ? 'Led by Sarpanch Rajesh Jailal Chauragade and Gram Panchayat Officer R. J. Bhaisare.'
          : 'Serving our village, development and progress is our goal. Led by Sarpanch Mohanlal Bhaudas Daani and Officer Leena Chauragade.',
        mr: isKatangi
          ? 'सरपंच राजेश जयलाल चौरागडे आणि ग्रामपंचायत अधिकारी आर. जे. भैसारे यांच्या नेतृत्वाखाली गावचा सर्वांगीण विकास.'
          : 'सरपंच मोहनलाल भाऊदास दाणी आणि ग्रामपंचायत अधिकारी लीना चौरागडे यांच्या नेतृत्वाखाली नागरिकांच्या सेवेसाठी तत्पर.',
      },
      data: {
        sarpanch: {
          name: {
            en: isKatangi ? 'Rajesh Jailal Chauragade' : 'Mohanlal Bhaudas Daani',
            mr: isKatangi ? 'राजेश जयलाल चौरागडे' : 'मोहनलाल भाऊदास दाणी',
          },
          role: { en: 'Sarpanch', mr: 'सरपंच' },
          message: {
            en: isKatangi
              ? 'Committed to transparent governance and building a clean, educated, self-reliant Katangi(Bk).'
              : 'Serving our village, development and progress is our goal. We are committed to providing excellent services to all citizens under Digital India.',
            mr: isKatangi
              ? 'स्वच्छ, सुशिक्षित, सक्षम व स्वावलंबी कटंगी(बु) गाव निर्माण करण्यासाठी सर्व ग्रामस्थांच्या सहकार्याने कार्यरत.'
              : 'आमच्या गावाची सेवा, विकास आणि प्रगती हेच आमचे ध्येय आहे. डिजिटल इंडिया अंतर्गत सर्व नागरिकांना उत्तम सेवा देण्यासाठी आम्ही कटिबद्ध आहोत.',
          },
          photoUrl: isKatangi
            ? 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80'
            : 'https://res.cloudinary.com/dxw81kno8/image/upload/v1782321258/mohanlal_y0brzq.jpg',
        },
        gramsevak: {
          name: {
            en: isKatangi ? 'R. J. Bhaisare' : 'Leena Chauragade',
            mr: isKatangi ? 'आर. जे. भैसारे' : 'लीना चौरागडे',
          },
          role: { en: 'Gram Panchayat Officer', mr: 'ग्रामपंचायत अधिकारी' },
          message: {
            en: 'Ensuring transparent, timely delivery of all citizen certificates and government welfare schemes.',
            mr: 'शासनाच्या सर्व कल्याणकारी योजना व दाखले नागरिकांपर्यंत वेळेत आणि पारदर्शकपणे पोहोचवण्यासाठी कार्यरत.',
          },
          photoUrl: isKatangi
            ? 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop&q=80'
            : 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776189628/leena_aeedzt.jpg',
        },
      },
      order: 4,
      isVisible: true,
    },
    {
      siteCode,
      page: 'home',
      sectionKey: 'quick_services_banner',
      name: 'Services Highlight Grid',
      title: {
        en: isKatangi ? 'Panchayat Services' : 'Gram Panchayat Services',
        mr: 'ग्रामपंचायत सेवा',
      },
      subtitle: {
        en: 'Services available for citizens transparently and efficiently',
        mr: 'नागरिकांच्या सुविधेसाठी उपलब्ध सेवा',
      },
      content: {
        en: 'Birth-Death Certificates, Housing Schemes, Health Services, Water Supply, Electricity Connection, Education Support, Social Security, and Taxes & Licenses.',
        mr: 'जन्म-मृत्यू प्रमाणपत्र, गृहनिर्माण योजना, आरोग्य सेवा, पाणी पुरवठा, वीज कनेक्शन, शिक्षण सहाय्य, सामाजिक सुरक्षा आणि कर व परवाने.',
      },
      order: 5,
      isVisible: true,
    },
    {
      siteCode,
      page: 'home',
      sectionKey: 'schemes_banner',
      name: 'Featured Welfare Schemes',
      title: {
        en: 'Government Schemes',
        mr: 'सरकारी योजना',
      },
      subtitle: {
        en: `Schemes available under Gram Panchayat ${villageEn}`,
        mr: `ग्रामपंचायत ${villageMr} अंतर्गत उपलब्ध शासकीय योजना`,
      },
      content: {
        en: 'PMKSY, National Food Security Mission, Jalyukt Shivar, Smart Village, PMAY, Swachh Bharat Mission, MGNREGA, Women & Child Welfare, and Education Schemes.',
        mr: 'प्रधानमंत्री कृषी सिंचन योजना, राष्ट्रीय अन्न सुरक्षा, जलयुक्त शिवार, स्मार्ट ग्राम, प्रधानमंत्री आवास, स्वच्छ भारत मिशन, मनरेगा आणि महिला-बालकल्याण योजना.',
      },
      order: 6,
      isVisible: true,
    },

    /* ================= ABOUT US PAGE SECTIONS ================= */
    {
      siteCode,
      page: 'about',
      sectionKey: 'history',
      name: 'About the Village',
      title: {
        en: isKatangi
          ? 'About Gram Panchayat Katangi(Bk)'
          : 'Gram Panchayat Gankhaira — Village Identity, Schemes & Services',
        mr: isKatangi
          ? 'ग्रामपंचायत कटंगी(बु) विषयी'
          : 'ग्रामपंचायत गणखैरा — गावाची ओळख, योजना व सेवा',
      },
      subtitle: {
        en: `Goregaon Taluka, Gondia District, Maharashtra`,
        mr: `गोरेगाव तालुका, गोंदिया जिल्हा, महाराष्ट्र`,
      },
      content: {
        en: isKatangi
          ? 'Katangi(Bk) is a beautiful, green and culturally rich village in Goregaon taluka of Gondia district. With its farmlands and nature-rich surroundings, this place truly represents rural Maharashtra. Agriculture is the main occupation, with rice and vegetables being the major crops. Some villagers are also engaged in dairy farming and small-scale industries.'
          : 'Gankhaira is a natural, peaceful and progressive rural village located in Goregaon Taluka of Gondia District in Maharashtra. Agriculture is the main occupation of Gankhaira village. Rice, paddy, corn, pigeon peas, chickpeas and seasonal vegetables are cultivated on a large scale, alongside dairy farming, animal husbandry and small industries.',
        mr: isKatangi
          ? 'कटंगी(बु) हे गोंदिया जिल्ह्यातील गोरेगाव तालुक्यातील एक सुंदर, हिरवेगार आणि संस्कृती समृद्ध गाव आहे. शेती हा येथील मुख्य व्यवसाय असून तांदूळ आणि भाजीपाला ही पिकं मोठ्या प्रमाणावर घेतली जातात. तसेच काही ग्रामस्थ दुग्धव्यवसाय आणि लघुउद्योगात कार्यरत आहेत.'
          : 'गणखैरा हे महाराष्ट्रातील गोंदिया जिल्ह्यातील गोरेगाव तालुक्यात वसलेले एक निसर्गसंपन्न, शांत आणि प्रगतिशील ग्रामीण गाव आहे. शेती हा गणखैरा गावाचा मुख्य व्यवसाय आहे. भात, धान, मका, तूर, हरभरा तसेच हंगामी भाजीपाला ही पिकं मोठ्या प्रमाणावर घेतली जातात.',
      },
      media: [
        {
          url: isKatangi
            ? 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111551/village1_afbr75.jpg'
            : 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102999/village1_fu6cin.jpg',
          type: 'image',
          alt: `${villageEn} Village`,
        },
      ],
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'about',
      sectionKey: 'geography',
      name: 'Transportation & Connectivity',
      title: {
        en: 'Transportation & Connectivity',
        mr: 'दळणवळण व वाहतूक सुविधा',
      },
      subtitle: {
        en: 'Road, ST bus, railway and nearby health connectivity',
        mr: 'रस्ते, एस.टी. बस, रेल्वे स्थानक व संपर्क सुविधा',
      },
      content: {
        en: isKatangi
          ? 'Katangi(Bk) is connected to Goregaon and Tiroda cities by road with regular ST bus service. Private bus service is available within 3 km and Hirdamali railway station is ~2-3 km away. Primary health sub-center is available in the village.'
          : 'Gankhaira is connected to Goregaon and Kohmara by road with regular ST bus service. A railway station is available right within the village. Private bus service is within 1-2 km. For primary health sub-center treatment, citizens visit Tumkheda, Goregaon, or Kavlewada.',
        mr: isKatangi
          ? 'कटंगी(बु) हे गाव गोरेगाव आणि तिरोडा शहरांशी रस्ते व नियमित एस.टी. बस सेवेद्वारे जोडलेले आहे. जवळचे हिरडामाली रेल्वे स्थानक २-३ कि.मी. अंतरावर असून गावात प्राथमिक आरोग्य उपकेंद्र उपलब्ध आहे.'
          : 'गणखैरा गाव गोरेगाव ते कोहमारा रस्ते मार्गाशी व नियमित एस.टी. बससेवेशी जोडलेले आहे. गावामध्येच रेल्वे स्थानक उपलब्ध आहे व १-२ कि.मी. वर खासगी बस सेवा आहे.',
      },
      data: isKatangi
        ? {
            publicBus: { en: 'Available in village', mr: 'गावात उपलब्ध' },
            privateBus: { en: 'Available within 3 km', mr: '३ कि.मी. अंतर्गत उपलब्ध' },
            railway: { en: 'Hirdamali (~2-3 km)', mr: 'हिरडामाली (~२-३ कि.मी.)' },
          }
        : {
            publicBus: { en: 'Available in village', mr: 'गावात उपलब्ध' },
            privateBus: { en: '1-2 km distance', mr: '१–२ कि.मी. अंतरावर' },
            railway: { en: 'Available within village', mr: 'गावामध्येच उपलब्ध' },
            pondsCount: 9,
            wellsCount: 12,
          },
      order: 2,
      isVisible: true,
    },
    {
      siteCode,
      page: 'about',
      sectionKey: 'vision_mission',
      name: 'Vision & Mission',
      title: {
        en: isKatangi ? 'Our Guiding Vision and Efforts' : 'Vision & Mission',
        mr: isKatangi ? 'आमचा मार्गदर्शक दृष्टीकोन आणि प्रयत्न' : 'दृष्टिकोन व ध्येय',
      },
      subtitle: {
        en: 'Clean, educated, capable and self-reliant village',
        mr: 'स्वच्छ, सुशिक्षित, सक्षम व स्वावलंबी गाव निर्माण करणे',
      },
      content: {
        en: isKatangi
          ? 'Vision: Our vision is to create a clean, educated, capable and self-reliant village.\n\nMission:\n1. Special initiatives for women, children, senior citizens and vulnerable groups.\n2. Transparent and effective implementation of all government schemes.\n3. Continuous improvement in roads, water, electricity, health and sanitation.\n4. Conservation of natural resources and eco-friendly measures.\n5. Fostering democratic participation through Gram Sabha.'
          : 'Vision: Ensuring comprehensive, sustainable and inclusive development providing every citizen with basic facilities, education, health, security and development opportunities.\n\nMission: Creating a clean, educated, capable and self-reliant village by involving villagers in basic facilities, employment opportunities and inclusive growth.',
        mr: isKatangi
          ? 'दृष्टी: स्वच्छ, सुशिक्षित, सक्षम व स्वावलंबी गाव निर्माण करणे हाच आमचा दृष्टीकोन आहे.\n\nध्येय:\n१. महिला, मुलं, ज्येष्ठ नागरिक व दुर्बल घटकांसाठी विशेष उपक्रम.\n२. सर्व सरकारी योजना पारदर्शकपणे व प्रभावीपणे राबवणे.\n३. रस्ते, पाणी, वीज, आरोग्य व स्वच्छतेमध्ये सातत्यपूर्ण सुधारणा.\n४. नैसर्गिक संसाधनांचे संवर्धन व पर्यावरणपूरक उपाययोजना.\n५. ग्रामसभेच्या माध्यमातून लोकसहभाग वाढवणे.'
          : 'दृष्टिकोन: गावाचा समग्र, शाश्वत आणि समावेशक विकास सुनिश्चित करून प्रत्येक नागरिकाला मूलभूत सुविधा, शिक्षण, आरोग्य आणि सुरक्षा प्रदान करणे.\n\nध्येय: स्वच्छ, सुशिक्षित, सक्षम आणि आत्मनिर्भर गाव निर्माण करणे.',
      },
      order: 3,
      isVisible: true,
    },
    {
      siteCode,
      page: 'about',
      sectionKey: 'administrative_structure',
      name: 'Panchayat Committee & Staff',
      title: {
        en: 'Gram Panchayat Members & Staff',
        mr: 'ग्रामपंचायत सदस्य व कर्मचारी',
      },
      subtitle: {
        en: 'Elected members and administrative staff serving the village',
        mr: 'गावाच्या सेवेसाठी कार्यरत निर्वाचित सदस्य व कर्मचारी',
      },
      content: {
        en: isKatangi
          ? '8 Elected Ward Members, Computer Operator, and Gram Panchayat Peon supporting Sarpanch and Gram Panchayat Officer.'
          : '8 Elected Ward Members, Computer Operator, Gram Shippai, and Water Supply Staff supporting Sarpanch, Deputy Sarpanch, and Gram Panchayat Officer.',
        mr: isKatangi
          ? 'सरपंच व ग्रामपंचायत अधिकाऱ्यांसह ८ ग्रामपंचायत सदस्य, संगणक परिचालक व ग्राम शिपाई.'
          : 'सरपंच, उपसरपंच व ग्रामपंचायत अधिकाऱ्यांसह ८ ग्रामपंचायत सदस्य, संगणक परिचालक, ग्राप शिपाई व पाणी पुरवठा कर्मचारी.',
      },
      order: 4,
      isVisible: true,
    },

    /* ================= NOTICES PAGE ================= */
    {
      siteCode,
      page: 'notices',
      sectionKey: 'header',
      name: 'Notices Page Header',
      title: {
        en: 'All Notices',
        mr: 'सर्व सूचना',
      },
      subtitle: {
        en: `Official notifications and announcements of Gram Panchayat ${villageEn}`,
        mr: `ग्रामपंचायत ${villageMr} कडून जारी होणाऱ्या अधिकृत सूचना`,
      },
      content: {
        en: 'Gram Sabha meetings, water supply updates, health camps, property tax deadlines, and public notices.',
        mr: 'ग्रामसभा बैठका, पाणीपुरवठा सूचना, आरोग्य शिबिरे, मालमत्ता कर व इतर जाहीर सूचना.',
      },
      order: 1,
      isVisible: true,
    },

    /* ================= SCHEMES PAGE ================= */
    {
      siteCode,
      page: 'schemes',
      sectionKey: 'header',
      name: 'Schemes Page Header',
      title: {
        en: isKatangi ? 'Government Schemes' : 'All Government Schemes',
        mr: isKatangi ? 'सरकारी योजना' : 'सर्व शासकीय योजना',
      },
      subtitle: {
        en: `Schemes available under Gram Panchayat ${villageEn}`,
        mr: `ग्रामपंचायत ${villageMr} अंतर्गत उपलब्ध योजना`,
      },
      content: {
        en: 'Contact Gram Panchayat office for more details on agriculture, housing, women & child welfare, and education schemes.',
        mr: 'कृषी, गृहनिर्माण, महिला व बालविकास आणि शिक्षण योजनांच्या अधिक माहितीसाठी ग्रामपंचायत कार्यालयाशी संपर्क साधा.',
      },
      order: 1,
      isVisible: true,
    },

    /* ================= SERVICES PAGE ================= */
    {
      siteCode,
      page: 'services',
      sectionKey: 'header',
      name: 'Services Page Header',
      title: {
        en: 'Gram Panchayat Services',
        mr: 'ग्रामपंचायत सेवा',
      },
      subtitle: {
        en: 'Various services are available for citizens transparently and efficiently.',
        mr: 'नागरिकांच्या सुविधेसाठी आमच्याकडे विविध सेवा पारदर्शक आणि कार्यक्षम पद्धतीने प्रदान केल्या जातात.',
      },
      content: {
        en: 'Apply via Aaple Sarkar / eGramSwaraj or at the Gram Panchayat Office.',
        mr: 'आपले सरकार / eGramSwaraj पोर्टलद्वारे किंवा ग्रामपंचायत कार्यालयात सेवा उपलब्ध आहेत.',
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'services',
      sectionKey: 'charter',
      name: 'Citizen Charter & Digital Facilities',
      title: {
        en: 'Panchayat Office Digital Facilities',
        mr: 'पंचायत कार्यालय डिजिटल सुविधा',
      },
      subtitle: {
        en: 'Equipped with Computer, Laptop, Scanner, Printer, WiFi-Fiber & Common Service Center (CSC)',
        mr: 'संगणक, लॅपटॉप, स्कॅनर, प्रिंटर, WiFi-Fiber आणि सामान्य सेवा केंद्र (CSC) सुविधांसह सुसज्ज',
      },
      content: {
        en: 'All essential certificates including Birth, Death, Residence, Income, Caste, and Form 8A are supported through digital e-Governance.',
        mr: 'जन्म दाखला, मृत्यू दाखला, रहिवासी दाखला, उत्पन्न दाखला, जात प्रमाणपत्र व नमुना ८ अ साठी डिजिटल सेवा.',
      },
      order: 2,
      isVisible: true,
    },

    /* ================= GALLERY PAGE ================= */
    {
      siteCode,
      page: 'gallery',
      sectionKey: 'header',
      name: 'Gallery Page Header',
      title: {
        en: isKatangi ? 'Gallery' : 'Photo Gallery',
        mr: isKatangi ? 'छायाचित्रे' : 'फोटो गॅलरी',
      },
      subtitle: {
        en: isKatangi
          ? 'Katangi(Bk) village in Goregaon taluka of Gondia district is known as an extremely active and progressive village.'
          : 'Glimpses of Gankhaira village life, schools, and community events.',
        mr: isKatangi
          ? 'गोंदिया जिल्ह्याच्या गोरेगाव तालुक्यातील कटंगी(बु) हे गाव अत्यंत सक्रिय आणि प्रगतिशील म्हणून ओळखले जाते.'
          : 'गणखैरा गावातील निसर्ग, शाळा व सांस्कृतिक कार्यक्रमांची झलक.',
      },
      content: {
        en: 'Browse photos across Village, School, Health, Development Works, and Events categories.',
        mr: 'गाव, शाळा, आरोग्य, विकास कामे आणि कार्यक्रम श्रेणीतील छायाचित्रे पहा.',
      },
      order: 1,
      isVisible: true,
    },

    /* ================= FACILITIES PAGE ================= */
    {
      siteCode,
      page: 'facilities',
      sectionKey: 'header',
      name: 'Facilities Page Header',
      title: {
        en: 'Facilities & Resources',
        mr: 'सुविधा व संसाधने',
      },
      subtitle: {
        en: `Education, Health, Water Resources, Infrastructure and Assets in ${villageEn}`,
        mr: `${villageMr} गावातील शिक्षण, आरोग्य, पाणी संसाधने व सार्वजनिक सुविधा`,
      },
      content: {
        en: isKatangi
          ? 'Includes Zilla Parishad School, 4 Anganwadi centers, Primary Health Sub-Center, 6 public wells, 15 borewells, 3 springs, and 142 light poles.'
          : 'Includes ZP/Primary/Secondary schools, 4 Anganwadis, health centers, 34 handpumps, 140 borewells, 119 wells, 13 rice mills, 9 village ponds, and 12 agricultural wells.',
        mr: isKatangi
          ? 'जिल्हा परिषद शाळा, ४ अंगणवाडी केंद्रे, प्राथमिक आरोग्य उपकेंद्र, ६ सार्वजनिक विहिरी, १५ बोअरवेल, ३ आड व १४२ लाईट पोल.'
          : 'जिल्हा परिषद व माध्यमिक शाळा, ४ अंगणवाडी, आरोग्य केंद्र, ३४ हातपंप, १४० बोअरवेल, ११९ विहिरी, १३ राईस मिल, ९ तलाव व १२ शेती विहिरी.',
      },
      order: 1,
      isVisible: true,
    },

    /* ================= CONTACT PAGE ================= */
    {
      siteCode,
      page: 'contact',
      sectionKey: 'header',
      name: 'Contact Page Header',
      title: {
        en: 'Contact Us',
        mr: 'संपर्क करा',
      },
      subtitle: {
        en: isKatangi ? "We'd love to hear from you" : 'Panchayat Office Information & Citizen Support',
        mr: isKatangi ? 'आम्हाला तुमच्या प्रश्नांची उत्तरे द्यायला आवडेल' : 'पंचायत कार्यालय संपर्क माहिती व तक्रार निवारण',
      },
      content: {
        en: isKatangi
          ? 'Gram Panchayat Office Katangi(Bk), Tal. Goregaon, Dist. Gondia, Maharashtra - 441807. Office Hours: Mon-Sat 9:45 AM to 5:45 PM.'
          : 'At. Po. Gankhaira, Tah. Goregaon, Dist. Gondia, Maharashtra. Distance from bus stand: 2 km. Office Hours: Mon-Sat 10:00 AM to 5:00 PM.',
        mr: isKatangi
          ? 'ग्रामपंचायत कार्यालय कटंगी(बु), ता. गोरेगाव, जि. गोंदिया, महाराष्ट्र - ४४१८०७. कार्यालयीन वेळ: सोम-शनि स. ९.४५ ते सायं. ५.४५.'
          : 'मु. पो. गणखैरा, ता. गोरेगाव, जि. गोंदिया, महाराष्ट्र. बसस्थानकापासून अंतर: २ किमी. वेळ: सोम-शनि स. १०:०० ते सायं. ५:००.',
      },
      data: {
        googleMapsUrl: isKatangi
          ? 'https://maps.google.com/?q=Katangi,+Goregaon,+Gondia,+Maharashtra,+India'
          : 'https://maps.google.com/?q=Gankhaira,+Gondia,+Maharashtra,+India',
      },
      order: 1,
      isVisible: true,
    },

    /* ================= GLOBAL HEADER & FOOTER ================= */
    {
      siteCode,
      page: 'header_footer',
      sectionKey: 'header_settings',
      name: 'Header & Navigation Bar Settings',
      title: {
        en: isKatangi ? 'Gram Panchayat Office Katangi(Bk)' : 'Gram Panchayat Gankhaira',
        mr: isKatangi ? 'ग्रामपंचायत कार्यालय कटंगी(बु)' : 'ग्रामपंचायत गणखैरा',
      },
      subtitle: {
        en: 'Taluka Goregaon, District Gondia, Maharashtra',
        mr: 'ता. गोरेगाव, जि. गोंदिया, महाराष्ट्र शासन',
      },
      data: {
        tollFreeNumber: isKatangi ? '7499075169' : '9673371624',
        officeTimings: {
          en: isKatangi ? 'Mon - Sat: 9:45 AM - 5:45 PM' : 'Mon - Sat: 10:00 AM - 5:00 PM',
          mr: isKatangi ? 'सोम - शनि: स. ९.४५ ते सायं. ५.४५' : 'सोम - शनि: स. १०:०० ते सायं. ५:००',
        },
        emergencyNumber: '112',
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'header_footer',
      sectionKey: 'footer_settings',
      name: 'Footer & Legal Settings',
      title: {
        en: `Gram Panchayat ${villageEn}`,
        mr: `ग्रामपंचायत ${villageMr}`,
      },
      subtitle: {
        en: isKatangi
          ? 'Service, Development & Progress of Our Village'
          : 'A Symbol of Development, Unity and Progress',
        mr: isKatangi
          ? 'आमच्या गावाची सेवा, विकास आणि प्रगती'
          : 'विकास, एकोपा आणि प्रगतीचं प्रतीक',
      },
      content: {
        en: `© 2026 Gram Panchayat ${villageEn}. All rights reserved.`,
        mr: `© २०२६ ग्रामपंचायत ${villageMr}. सर्व हक्क राखीव.`,
      },
      data: {
        quickLinks: [
          { label: { en: 'Home', mr: 'मुख्यपृष्ठ' }, url: '/' },
          { label: { en: 'About Us', mr: 'आमच्याबद्दल' }, url: '/about' },
          { label: { en: 'Notices', mr: 'सूचना' }, url: '/notices' },
          { label: { en: 'Schemes', mr: 'योजना' }, url: '/schemes' },
          { label: { en: 'Services', mr: 'सेवा' }, url: '/services' },
          { label: { en: 'Gallery', mr: 'छायाचित्रे' }, url: '/gallery' },
          { label: { en: 'Contact', mr: 'संपर्क' }, url: '/contact' },
        ],
      },
      order: 2,
      isVisible: true,
    },
  ];
};

export const SEED_OFFICIALS: OfficialData[] = [
  // ================= GANKHAIRA OFFICIALS, MEMBERS & STAFF =================
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Mohanlal Bhaudas Daani', mr: 'मोहनलाल भाऊदास दाणी' },
    designation: { en: 'Sarpanch', mr: 'सरपंच' },
    roleCategory: 'sarpanch',
    phone: '97641 07262',
    email: 'Danimohandani@gmail.com',
    photoUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/v1782321258/mohanlal_y0brzq.jpg',
    termStart: '2023',
    termEnd: '2028',
    order: 1,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Anuraj Rajkumar Sarojkar', mr: 'अनुराज राजकुमार सरोजकर' },
    designation: { en: 'Deputy Sarpanch', mr: 'उपसरपंच' },
    roleCategory: 'upsarpanch',
    phone: '9923731223',
    email: 'anu.as.saro@gmail.com',
    photoUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776191347/anu_dzt9o0_bnwuz8.jpg',
    termStart: '2023',
    termEnd: '2028',
    order: 2,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Leena Chauragade', mr: 'लीना चौरागडे' },
    designation: { en: 'Grampanchayat Officer', mr: 'ग्रामपंचायत अधिकारी' },
    roleCategory: 'gramsevak',
    phone: '8446975019',
    email: 'gankhaira3505@epanchayat.gov.in',
    photoUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776189628/leena_aeedzt.jpg',
    termStart: '2022',
    termEnd: 'Present',
    order: 3,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Geeta Yashwantrao Gawrane', mr: 'गीता यशवंतराव गावराने' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 1,
    phone: '',
    order: 4,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Pushparaj Janbandhu', mr: 'पुष्पराज जनबंधू' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 1,
    phone: '',
    order: 5,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Hitendra Gulabchand Pardhi', mr: 'हितेंद्र गुलाबचंद पारधी' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 2,
    phone: '',
    order: 6,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Nandkishor Dhanraj Tupat', mr: 'नंदकिशोर धनराज तुपट' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 2,
    phone: '',
    order: 7,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Latabai Rupchand Patle', mr: 'लताबाई रुपचंद पटले' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 2,
    phone: '',
    order: 8,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Gayatri Rajkapur Mohbe', mr: 'गायत्री राजकपूर मोहबे' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 3,
    phone: '',
    order: 9,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Damyanta Umashankar Sendurkar', mr: 'दम्यन्ता उमाशंकर सेन्दुरकर' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 3,
    phone: '',
    order: 10,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Varsha Jageshwar Kalpati', mr: 'वर्षा जागेश्वर कळपती' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 3,
    phone: '',
    order: 11,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Rimeshwari Sevakram Patle', mr: 'रीमेश्वरी सेवकराम पटले' },
    designation: { en: 'Computer Operator', mr: 'संगणक परिचालक' },
    roleCategory: 'staff',
    phone: '',
    order: 12,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'G.B. Kumbalwar', mr: 'जी.बी. कुम्बलवार' },
    designation: { en: 'Gram Shippai', mr: 'ग्राप शिपाई' },
    roleCategory: 'staff',
    phone: '',
    order: 13,
    isActive: true,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Anil Kambale', mr: 'अनिल कांबळे' },
    designation: { en: 'Water Supply Staff', mr: 'पाणी पुरवठा कर्मचारी' },
    roleCategory: 'staff',
    phone: '',
    order: 14,
    isActive: true,
  },

  // ================= KATANGI OFFICIALS, MEMBERS & STAFF =================
  {
    siteCode: 'gpkatangi',
    name: { en: 'Rajesh Jailal Chauragade', mr: 'राजेश जयलाल चौरागडे' },
    designation: { en: 'Sarpanch', mr: 'सरपंच' },
    roleCategory: 'sarpanch',
    phone: '8390455595',
    email: 'sarpanch.katangi@gmail.com',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80',
    termStart: '2023',
    termEnd: '2028',
    order: 1,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'R. J. Bhaisare', mr: 'आर. जे. भैसारे' },
    designation: { en: 'Gram Panchayat Officer', mr: 'ग्रामपंचायत अधिकारी' },
    roleCategory: 'gramsevak',
    phone: '7499075169',
    email: 'katangi3505@gmail.com',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop&q=80',
    termStart: '2022',
    termEnd: 'Present',
    order: 2,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Mr. Tejendra Rupalal Harinkhede', mr: 'श्री. तेजेन्द्र रुपलाल हरिणखेडे' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 1,
    phone: '',
    order: 3,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Mr. Manohar Khemraj Mauje', mr: 'श्री. मनोहर खेमराज मौजे' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 2,
    phone: '',
    order: 4,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Mrs. Geita Bhumeshwar Gawrane', mr: 'श्रीमती गिता भुमेश्वर गावराने' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 3,
    phone: '',
    order: 5,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Mr. Kishorkumar Sonu Bopche', mr: 'श्री किशोरकुमार सोनु बोपचे' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 4,
    phone: '',
    order: 6,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Mrs. Sarita Mahendra Neware', mr: 'श्रीमती सरिता महेंद्र नेवारे' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 5,
    phone: '',
    order: 7,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Mrs. Meena Omendra Tembhurnikar', mr: 'श्रीमती मिना ओमेंद्र टेंभुर्णिकर' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 6,
    phone: '',
    order: 8,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Mrs. Rishikanta Chotelal Chauragade', mr: 'श्रीमती ऋषीकांता छोटेलाल चौरागडे' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 7,
    phone: '',
    order: 9,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Mrs. Shilpa Roshankumar Shahare', mr: 'श्रीमती शिल्पा रोशनकुमार शहारे' },
    designation: { en: 'Gram Panchayat Member', mr: 'ग्रामपंचायत सदस्य' },
    roleCategory: 'ward_member',
    wardNumber: 8,
    phone: '',
    order: 10,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Mrs. Megha Vijaykumar Faye', mr: 'श्रीमती मेघा विजयकुमार फाये' },
    designation: { en: 'Computer Operator', mr: 'संगणक परिचालक' },
    roleCategory: 'staff',
    phone: '',
    order: 11,
    isActive: true,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Mr. Chandrashekhar Bhojraj Kawale', mr: 'श्री. चंद्रशेखर भोजराज कावळे' },
    designation: { en: 'Peon', mr: 'ग्राम शिपाई' },
    roleCategory: 'staff',
    phone: '',
    order: 12,
    isActive: true,
  },
  ...RENGEPAR_OFFICIALS,
];

export const SEED_NOTICES: NoticeData[] = [
  // ================= GANKHAIRA NOTICES =================
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Gram Sabha Notice', mr: 'ग्रामसभेची सूचना' },
    description: {
      en: 'Gram Sabha will be held on 20 March 2024 at 11 AM at Gram Panchayat office. All citizens must attend.',
      mr: 'ग्रामसभा दिनांक २० मार्च २०२४ रोजी सकाळी ११ वाजता ग्रामपंचायत कार्यालयात भरविण्यात येणार आहे. सर्व नागरिकांनी उपस्थित राहणे अनिवार्य आहे.',
    },
    category: 'gram_sabha',
    publishDate: '2024-03-10',
    isPinned: true,
    status: 'published',
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Water Supply Closure', mr: 'पाणीपुरवठा बंद' },
    description: {
      en: 'Water supply will be closed from 9 AM to 5 PM on 12 March 2024 for repair work. Please store water in advance.',
      mr: 'दिनांक १२ मार्च २०२४ रोजी पाणीपुरवठा दुरुस्ती कामासाठी सकाळी ९ ते संध्याकाळी ५ या वेळेत बंद राहील. कृपया आधी पाणी साठवून ठेवावे.',
    },
    category: 'general',
    publishDate: '2024-03-08',
    isPinned: false,
    status: 'published',
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Health Camp', mr: 'आरोग्य शिबिर' },
    description: {
      en: 'Free health checkup camp will be organized on 8 March 2024 at 9 AM. Citizens of all age groups can participate.',
      mr: 'विनामूल्य आरोग्य तपासणी शिबिर दिनांक ८ मार्च २०२४ रोजी सकाळी ९ वाजता आयोजित केले जाणार आहे. सर्व वयोगटातील नागरिक सहभागी होऊ शकतात.',
    },
    category: 'health',
    publishDate: '2024-03-05',
    isPinned: false,
    status: 'published',
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Property Tax Payment', mr: 'मालमत्ता कर भरणा' },
    description: {
      en: 'Last date for property tax payment is 31 March 2024. Please contact Gram Panchayat office for timely payment.',
      mr: 'मालमत्ता कराची अंतिम तारीख ३१ मार्च २०२४ आहे. वेळेवर कर भरण्यासाठी कृपया ग्रामपंचायत कार्यालयात संपर्क करा.',
    },
    category: 'important',
    publishDate: '2024-03-01',
    isPinned: false,
    status: 'published',
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Road Repair', mr: 'रस्ते दुरुस्ती' },
    description: {
      en: 'Repair work on main village road will be ongoing from 15 to 20 March 2024. Traffic disruption may occur.',
      mr: 'गावातील मुख्य रस्त्यावर दुरुस्ती कामे दिनांक १५ ते २० मार्च २०२४ दरम्यान चालू असतील. वाहतुकीत व्यत्यय येऊ शकतो.',
    },
    category: 'general',
    publishDate: '2024-02-28',
    isPinned: false,
    status: 'published',
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Educational Assistance Scheme', mr: 'शैक्षणिक मदत योजना' },
    description: {
      en: 'Last date to apply for government assistance scheme for 10th and 12th passed students is 31 March 2024.',
      mr: '१०वी व १२वी उत्तीर्ण विद्यार्थ्यांसाठी शासकीय मदत योजनेसाठी अर्ज करण्याची अंतिम तारीख ३१ मार्च २०२४ आहे.',
    },
    category: 'important',
    publishDate: '2024-02-25',
    isPinned: true,
    status: 'published',
  },

  // ================= KATANGI NOTICES =================
  {
    siteCode: 'gpkatangi',
    title: { en: 'Gram Sabha Notice', mr: 'ग्रामसभेची सूचना' },
    description: {
      en: 'Gram Sabha will be held on 20 March 2024 at 11 AM at Gram Panchayat office. All citizens must attend. Water supply, road repair, sanitation and other development works will be discussed in the Gram Sabha.',
      mr: 'ग्रामसभा दिनांक २० मार्च २०२४ रोजी सकाळी ११ वाजता ग्रामपंचायत कार्यालयात भरविण्यात येणार आहे. सर्व नागरिकांनी उपस्थित राहणे अनिवार्य आहे. ग्रामसभेत पाणीपुरवठा, रस्ते दुरुस्ती, स्वच्छता आणि इतर विकासकामांवर चर्चा होईल.',
    },
    category: 'gram_sabha',
    publishDate: '2024-03-15',
    isPinned: true,
    status: 'published',
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Water Supply Closure', mr: 'पाणीपुरवठा बंद' },
    description: {
      en: 'Water supply will be closed from 9 AM to 5 PM on 12 March 2024 for repair work. Please store water in advance. This work is necessary for the repair of the main water tank.',
      mr: 'दिनांक १२ मार्च २०२४ रोजी पाणीपुरवठा दुरुस्ती कामासाठी सकाळी ९ ते संध्याकाळी ५ या वेळेत बंद राहील. कृपया आधी पाणी साठवून ठेवावे. हे काम मुख्य पाणी टाकीच्या दुरुस्तीसाठी आवश्यक आहे.',
    },
    category: 'general',
    publishDate: '2024-03-10',
    isPinned: false,
    status: 'published',
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Health Camp', mr: 'आरोग्य शिबिर' },
    description: {
      en: 'Free health checkup camp will be organized on 8 March 2024 at 9 AM at Primary Health Center. Blood pressure, diabetes screening and general health checkups will be available.',
      mr: 'विनामूल्य आरोग्य तपासणी शिबिर दिनांक ८ मार्च २०२४ रोजी सकाळी ९ वाजता प्राथमिक आरोग्य केंद्रात आयोजित केले जाणार आहे. सर्व वयोगटातील नागरिक सहभागी होऊ शकतात.',
    },
    category: 'health',
    publishDate: '2024-03-05',
    isPinned: false,
    status: 'published',
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Property Tax Payment', mr: 'मालमत्ता कर भरणा' },
    description: {
      en: 'Last date for property tax payment is 31 March 2024. Please contact Gram Panchayat office for timely payment. Late payment will attract penalty.',
      mr: 'मालमत्ता कराची अंतिम तारीख ३१ मार्च २०२४ आहे. वेळेवर कर भरण्यासाठी कृपया ग्रामपंचायत कार्यालयात संपर्क करा. उशीरा भरणाऱ्यांना दंड आकारला जाईल.',
    },
    category: 'important',
    publishDate: '2024-03-01',
    isPinned: false,
    status: 'published',
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Road Repair', mr: 'रस्ते दुरुस्ती' },
    description: {
      en: 'Repair work on main village road will be ongoing from 15 to 20 March 2024. Traffic disruption may occur. Please use alternative routes.',
      mr: 'गावातील मुख्य रस्त्यावर दुरुस्ती कामे दिनांक १५ ते २० मार्च २०२४ दरम्यान चालू असतील. वाहतुकीत व्यत्यय येऊ शकतो.',
    },
    category: 'general',
    publishDate: '2024-02-28',
    isPinned: false,
    status: 'published',
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Educational Assistance Scheme', mr: 'शैक्षणिक मदत योजना' },
    description: {
      en: 'Last date to apply for government assistance scheme for 10th and 12th passed students is 31 March 2024. Eligible students should contact Gram Panchayat office with required documents.',
      mr: '१०वी व १२वी उत्तीर्ण विद्यार्थ्यांसाठी शासकीय मदत योजनेसाठी अर्ज करण्याची अंतिम तारीख ३१ मार्च २०२४ आहे. पात्र विद्यार्थ्यांनी आवश्यक कागदपत्रांसह ग्रामपंचायत कार्यालयात संपर्क साधावा.',
    },
    category: 'important',
    publishDate: '2024-02-25',
    isPinned: true,
    status: 'published',
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Power Supply Shutdown', mr: 'वीज पुरवठा बंद' },
    description: {
      en: 'Power supply will be shut down from 10 AM to 3 PM on 5 March 2024 for maintenance work. Please take necessary precautions during this period.',
      mr: 'दिनांक ५ मार्च २०२४ रोजी वीज देखभाल कामासाठी सकाळी १० ते दुपारी ३ या वेळेत वीज पुरवठा बंद राहील. या कालावधीत आवश्यक ती खबरदारी घ्यावी.',
    },
    category: 'general',
    publishDate: '2024-03-03',
    isPinned: false,
    status: 'published',
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Cleanliness Campaign', mr: 'स्वच्छता अभियान' },
    description: {
      en: 'A cleanliness campaign will be organized in the village on 10 March 2024. Assemble at Gram Panchayat office at 8 AM. All citizens should participate.',
      mr: 'दिनांक १० मार्च २०२४ रोजी गावात स्वच्छता अभियान आयोजित केले जाणार आहे. सकाळी ८ वाजता ग्रामपंचायत कार्यालयासमोर एकत्र यावे.',
    },
    category: 'general',
    publishDate: '2024-03-08',
    isPinned: false,
    status: 'published',
  },
  ...RENGEPAR_NOTICES,
];

function buildSchemesForSite(siteCode: string): SchemeData[] {
  return [
    {
      siteCode,
      title: { en: "Prime Minister's Irrigation Scheme (PMKSY)", mr: 'प्रधानमंत्री कृषी सिंचन योजना (PMKSY)' },
      shortDescription: {
        en: 'Increase water conservation and improve agricultural productivity by providing irrigation facilities to farmers.',
        mr: 'शेतकऱ्यांना सिंचन सुविधा उपलब्ध करून देऊन जलसंधारण वाढवणे आणि कृषी उत्पादनक्षमता सुधारवणे.',
      },
      category: 'agriculture',
      sponsor: 'central',
      eligibility: { en: 'Farmers with cultivable land in the Gram Panchayat', mr: 'ग्रामपंचायत हद्दीतील सर्व शेतकरी' },
      benefits: { en: 'Micro-irrigation subsidy & farm water conservation support', mr: 'सूक्ष्म सिंचन अनुदान व जलसंधारण सहाय्य' },
      requiredDocuments: ['Aadhaar Card', '7/12 & 8A Extract', 'Bank Passbook'],
      isActive: true,
      order: 1,
    },
    {
      siteCode,
      title: { en: 'National Food Security Mission (NFSA)', mr: 'राष्ट्रीय अन्न सुरक्षा अभियान (NFSA)' },
      shortDescription: {
        en: 'Strengthen food security and increase farmers income through improved agricultural production.',
        mr: 'शेती उत्पादनात वृद्धी करून अन्नसुरक्षा मजबूत करणे आणि शेतकऱ्यांचे उत्पन्न वाढवणे.',
      },
      category: 'agriculture',
      sponsor: 'central',
      eligibility: { en: 'Eligible ration card holders and farmers', mr: 'पात्र शिधापत्रिकाधारक व शेतकरी' },
      benefits: { en: 'Subsidized food grains and crop productivity support', mr: 'सवलतीच्या दरात अन्नधान्य व पीक उत्पादन सहाय्य' },
      requiredDocuments: ['Ration Card', 'Aadhaar Card'],
      isActive: true,
      order: 2,
    },
    {
      siteCode,
      title: { en: 'Jalyukt Shivar Campaign', mr: 'जलयुक्त शिवार अभियान' },
      shortDescription: {
        en: 'Increase water conservation in farms, water storage and agricultural development.',
        mr: 'शेतात जलसंधारण वाढवून शेतीचा विकास, पाणी साठवण आणि कृषी उत्पादनात वृद्धी.',
      },
      category: 'agriculture',
      sponsor: 'state',
      eligibility: { en: 'Farmers and village watershed committees', mr: 'शेतकरी व ग्राम पाणलोट समिती' },
      benefits: { en: 'Check dams, farm ponds, and groundwater recharge', mr: 'शेततळी, बंधारे व भूजल पुनर्भरण' },
      requiredDocuments: ['7/12 Extract', 'Gram Panchayat Application'],
      isActive: true,
      order: 3,
    },
    {
      siteCode,
      title: { en: 'Smart Village Scheme', mr: 'स्मार्ट ग्राम योजना' },
      shortDescription: {
        en: 'Improve rural infrastructure, sanitation, digitization, water conservation and social development.',
        mr: 'ग्रामीण भागातील पायाभूत सुविधा, स्वच्छता, डिजिटलीकरण, जलसंधारण आणि सामाजिक विकास सुधारणा.',
      },
      category: 'social_welfare',
      sponsor: 'state',
      eligibility: { en: 'All residents of the Gram Panchayat', mr: 'ग्रामपंचायतीतील सर्व रहिवासी' },
      benefits: { en: 'Digital governance, LED street lights, cleanliness & water projects', mr: 'डिजिटल प्रशासन, पथदिवे, स्वच्छता व जलसंधारण प्रकल्प' },
      requiredDocuments: ['Residence Proof'],
      isActive: true,
      order: 4,
    },
    {
      siteCode,
      title: { en: 'Pradhan Mantri Awas Yojana (Rural)', mr: 'प्रधानमंत्री आवास योजना (ग्रामीण)' },
      shortDescription: {
        en: 'Provide safe, quality and affordable pucca houses to homeless and needy rural families.',
        mr: 'गरजू व बेघर ग्रामीण कुटुंबांना सुरक्षित, गुणवत्तापूर्ण पक्के घर उपलब्ध करून देणारी योजना.',
      },
      category: 'housing',
      sponsor: 'central',
      eligibility: { en: 'Beneficiaries in SECC 2011 / Awas Plus list without pucca house', mr: 'SECC २०११ / आवास प्लस यादीतील पात्र लाभार्थी' },
      benefits: { en: 'Direct Benefit Transfer (DBT) housing grant + MGNREGA wages', mr: 'थेट बँक खात्यात घरकुल अनुदान + मनरेगा मजुरी' },
      requiredDocuments: ['Aadhaar Card', 'Ration Card', 'Bank Passbook', 'Job Card'],
      isActive: true,
      order: 5,
    },
    {
      siteCode,
      title: { en: 'Swachh Bharat Mission (Rural)', mr: 'स्वच्छ भारत मिशन (ग्रामीण)' },
      shortDescription: {
        en: 'Ensure cleanliness, household sanitation facilities and total village hygiene.',
        mr: 'सर्व गावांमध्ये स्वच्छता, वैयक्तिक शौचालय सुविधा आणि संपूर्ण स्वच्छता सुनिश्चित करणे.',
      },
      category: 'health',
      sponsor: 'central',
      eligibility: { en: 'Rural households without sanitation facilities', mr: 'शौचालय सुविधा नसलेली ग्रामीण कुटुंबे' },
      benefits: { en: 'Financial incentive for toilet construction & waste management', mr: 'शौचालय बांधकामासाठी आर्थिक अनुदान व कचरा व्यवस्थापन' },
      requiredDocuments: ['Aadhaar Card', 'Bank Passbook', 'Residence Proof'],
      isActive: true,
      order: 6,
    },
    {
      siteCode,
      title: { en: 'Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)', mr: 'महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार हमी योजना (MGNREGA)' },
      shortDescription: {
        en: 'Provides minimum 100 days of guaranteed employment per year and economic security to rural households.',
        mr: 'ग्रामीण भागातील कुटुंबांना वार्षिक किमान १०० दिवसांचा रोजगार आणि आर्थिक सुरक्षा उपलब्ध करून देणारी योजना.',
      },
      category: 'employment',
      sponsor: 'central',
      eligibility: { en: 'Adult members of rural households willing to do unskilled manual work', mr: 'ग्रामीण कुटुंबातील अकुशल काम करण्यास इच्छुक प्रौढ सदस्य' },
      benefits: { en: '100 days guaranteed wage employment per financial year', mr: 'दरवर्षी किमान १०० दिवसांची रोजगार हमी' },
      requiredDocuments: ['Job Card Application', 'Aadhaar Card', 'Bank Passbook', 'Passport Photo'],
      isActive: true,
      order: 7,
    },
    {
      siteCode,
      title: { en: "Savitribai Phule Women's Scheme", mr: 'सावित्रीबाई फुले महिला योजना' },
      shortDescription: {
        en: 'Helps women with self-employment, loans and business startups for economic empowerment.',
        mr: 'महिलांना आर्थिक सक्षमतेसाठी स्वरोजगार, कर्ज व व्यवसाय सुरू करण्यास मदत करणारी योजना.',
      },
      category: 'women_child',
      sponsor: 'state',
      eligibility: { en: 'Women residents and Women Self-Help Groups (SHGs)', mr: 'ग्रामीण महिला व महिला बचत गट' },
      benefits: { en: 'Subsidized loans and self-employment assistance', mr: 'सवलतीचे कर्ज व स्वरोजगार सहाय्य' },
      requiredDocuments: ['Aadhaar Card', 'Ration Card', 'Bank Passbook', 'SHG Certificate'],
      isActive: true,
      order: 8,
    },
    {
      siteCode,
      title: { en: 'Anganwadi Services Scheme', mr: 'आंगणवाडी सेवा योजना' },
      shortDescription: {
        en: 'Provides nutrition, health, immunization and preschool education facilities for young children and pregnant women.',
        mr: 'लहान मुलं व गर्भवती महिलांसाठी पोषण, आरोग्य, लसीकरण व पूर्वप्राथमिक शिक्षण सुविधा.',
      },
      category: 'women_child',
      sponsor: 'central',
      eligibility: { en: 'Children (0-6 years), pregnant women & lactating mothers', mr: '० ते ६ वर्षे वयोगटातील बालके, गर्भवती व स्तनदा माता' },
      benefits: { en: 'Supplementary nutrition, immunization, and growth monitoring', mr: 'पूरक पोषण आहार, लसीकरण व आरोग्य तपासणी' },
      requiredDocuments: ['Aadhaar Card', 'Mother & Child Protection Card'],
      isActive: true,
      order: 9,
    },
    {
      siteCode,
      title: { en: 'Beti Bachao Beti Padhao Scheme', mr: 'बेटी बचाओ बेटी पढाओ योजना' },
      shortDescription: {
        en: 'Promotes safety, education and gender equality for girl children.',
        mr: 'मुलींच्या सुरक्षितता, शिक्षण आणि लिंग समतेस प्रोत्साहन देणारी केंद्र शासनाची योजना.',
      },
      category: 'women_child',
      sponsor: 'central',
      eligibility: { en: 'Families with girl children', mr: 'मुली असणारी सर्व कुटुंबे' },
      benefits: { en: 'Educational awareness, Sukanya Samriddhi linkage & girl child welfare', mr: 'शैक्षणिक प्रोत्साहन, सुकन्या समृद्धी जोडणी व बालिका कल्याण' },
      requiredDocuments: ['Birth Certificate', 'Aadhaar Card'],
      isActive: true,
      order: 10,
    },
    {
      siteCode,
      title: { en: 'Mid Day Meal Scheme', mr: 'मिड डे मील योजना' },
      shortDescription: {
        en: 'Improves nutrition, school attendance and learning by providing nutritious meals to school students.',
        mr: 'शाळेतल्या विद्यार्थ्यांना पौष्टिक जेवण देऊन पोषण, उपस्थिती आणि शिक्षण सुधारणा.',
      },
      category: 'education',
      sponsor: 'central',
      eligibility: { en: 'Students enrolled in Zilla Parishad and government-aided schools', mr: 'जिल्हा परिषद व शासनमान्य शाळेतील विद्यार्थी' },
      benefits: { en: 'Free daily hot cooked nutritious meal at school', mr: 'शाळेत दररोज मोफत पौष्टिक मध्यान्ह भोजन' },
      requiredDocuments: ['School Enrollment'],
      isActive: true,
      order: 11,
    },
    {
      siteCode,
      title: { en: 'Student Encouragement Scheme', mr: 'विद्यार्थी प्रोत्साहन योजना' },
      shortDescription: {
        en: 'Provides financial assistance and honors to encourage academic performance among village students.',
        mr: 'विद्यार्थ्यांच्या शैक्षणिक कामगिरीला प्रोत्साहन देण्यासाठी आर्थिक सहाय्य व सन्मान.',
      },
      category: 'education',
      sponsor: 'panchayat',
      eligibility: { en: 'Meritorious 10th and 12th passed students of the village', mr: 'गावातील १०वी व १२वी उत्तीर्ण गुणवंत विद्यार्थी' },
      benefits: { en: 'Scholarship assistance and Gram Panchayat felicitation', mr: 'शिष्यवृत्ती सहाय्य व ग्रामपंचायतीतर्फे सत्कार' },
      requiredDocuments: ['Marksheet', 'Aadhaar Card', 'Residence Certificate'],
      isActive: true,
      order: 12,
    },
    {
      siteCode,
      title: { en: 'Sanjay Gandhi Destitute Scheme', mr: 'संजय गांधी निराधार योजना' },
      shortDescription: {
        en: 'Provides monthly financial assistance to elderly, economically weak and destitute citizens.',
        mr: 'वयस्क, आर्थिकदृष्ट्या दुर्बल आणि निराधार व्यक्तींना आर्थिक मदत व आधारभूत सुविधा.',
      },
      category: 'social_welfare',
      sponsor: 'state',
      eligibility: { en: 'Destitute persons, senior citizens, widows & differently-abled citizens', mr: 'निराधार व्यक्ती, ज्येष्ठ नागरिक, विधवा व दिव्यांग' },
      benefits: { en: 'Monthly pension directly into bank account', mr: 'बँक खात्यात दरमहा आर्थिक निवृत्तीवेतन' },
      requiredDocuments: ['Aadhaar Card', 'Age/Income Certificate', 'Bank Passbook'],
      isActive: true,
      order: 13,
    },
  ];
}

export const SEED_SCHEMES: SchemeData[] = [
  ...buildSchemesForSite('gpgankhaira'),
  ...buildSchemesForSite('gpkatangi'),
  ...RENGEPAR_SCHEMES,
];

function buildServicesForSite(siteCode: string): ServiceData[] {
  return [
    {
      siteCode,
      title: { en: 'Birth-Death Certificate', mr: 'जन्म-मृत्यू प्रमाणपत्र' },
      description: {
        en: 'Online application and verification service for birth and death certificates.',
        mr: 'जन्म आणि मृत्यू प्रमाणपत्रांसाठी ऑनलाइन अर्ज आणि सत्यापन सेवा.',
      },
      category: 'certificates',
      processingTime: '3 Days',
      fees: '₹20',
      requiredDocuments: ['Hospital Slip', 'Aadhaar Card', 'Ration Card'],
      onlineApplyLink: 'https://aaplesarkar.mahaonline.gov.in/',
      order: 1,
      isActive: true,
    },
    {
      siteCode,
      title: { en: 'Housing Schemes', mr: 'गृहनिर्माण योजना' },
      description: {
        en: 'Application for Pradhan Mantri Awas Yojana and other rural housing schemes.',
        mr: 'प्रधानमंत्री आवास योजना आणि इतर गृहनिर्माण योजनांसाठी अर्ज व मार्गदर्शन.',
      },
      category: 'social',
      processingTime: '7 Days',
      fees: 'Free',
      requiredDocuments: ['Aadhaar Card', 'Ration Card', 'Bank Passbook'],
      order: 2,
      isActive: true,
    },
    {
      siteCode,
      title: { en: 'Health Services', mr: 'आरोग्य सेवा' },
      description: {
        en: 'Primary Health Center, vaccination and health checkup facilities.',
        mr: 'प्राथमिक आरोग्य केंद्र, लसीकरण आणि आरोग्य तपासणी सुविधा.',
      },
      category: 'social',
      processingTime: 'Same Day',
      fees: 'Free',
      requiredDocuments: ['Aadhaar Card'],
      order: 3,
      isActive: true,
    },
    {
      siteCode,
      title: { en: 'Water Supply', mr: 'पाणी पुरवठा' },
      description: {
        en: 'Clean drinking water arrangement, tap connection services and pipeline maintenance.',
        mr: 'स्वच्छ पिण्याच्या पाण्याची व्यवस्था, नळ जोडणी सेवा आणि देखभाल.',
      },
      category: 'water_sanitation',
      processingTime: '5 Days',
      fees: 'As per GP resolution',
      requiredDocuments: ['Property Tax Receipt', 'Aadhaar Card'],
      order: 4,
      isActive: true,
    },
    {
      siteCode,
      title: { en: 'Electricity Connection / NOC', mr: 'वीज कनेक्शन व ना-हरकत प्रमाणपत्र' },
      description: {
        en: 'New electricity connection NOC and resolution of street light / electricity complaints.',
        mr: 'नवीन वीज जोडणीसाठी ना-हरकत प्रमाणपत्र आणि वीज संबंधी तक्रारींचे निराकरण.',
      },
      category: 'noc',
      processingTime: '3 Days',
      fees: '₹50',
      requiredDocuments: ['Property Tax Clear Receipt', 'Aadhaar Card'],
      order: 5,
      isActive: true,
    },
    {
      siteCode,
      title: { en: 'Education Support', mr: 'शिक्षण सहाय्य' },
      description: {
        en: 'Scholarships, mid-day meals and educational facilities information.',
        mr: 'शिष्यवृत्ती, मिड-डे मील आणि शैक्षणिक सुविधांची माहिती व दाखले.',
      },
      category: 'certificates',
      processingTime: '3 Days',
      fees: 'Free',
      requiredDocuments: ['Student Aadhaar Card', 'School Bonafide'],
      order: 6,
      isActive: true,
    },
    {
      siteCode,
      title: { en: 'Social Security', mr: 'सामाजिक सुरक्षा' },
      description: {
        en: 'Old age pension, disability pension and other social welfare schemes.',
        mr: 'वृद्धावस्था पेन्शन, अपंगत्व पेन्शन आणि इतर सामाजिक योजना सहाय्य.',
      },
      category: 'social',
      processingTime: '7 Days',
      fees: 'Free',
      requiredDocuments: ['Aadhaar Card', 'Age/Disability Proof', 'Bank Passbook'],
      order: 7,
      isActive: true,
    },
    {
      siteCode,
      title: { en: 'Taxes & Licenses (Form 8A)', mr: 'कर व परवाने (नमुना ८ अ)' },
      description: {
        en: 'Property tax assessment (Form 8A), professional license and tax payment services.',
        mr: 'मालमत्ता कर (नमुना ८ अ), व्यावसायिक परवाना आणि इतर कर संबंधी सेवा.',
      },
      category: 'revenue',
      processingTime: '2 Days',
      fees: '₹25',
      requiredDocuments: ['Previous Tax Receipt', 'Ownership Proof', 'Aadhaar Card'],
      order: 8,
      isActive: true,
    },
  ];
}

export const SEED_SERVICES: ServiceData[] = [
  ...buildServicesForSite('gpgankhaira'),
  ...buildServicesForSite('gpkatangi'),
  ...RENGEPAR_SERVICES,
];

export const SEED_GALLERY: GalleryItemData[] = [
  // ================= GANKHAIRA GALLERY (18 Cloudinary Photos) =================
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Village Scene 1', mr: 'गाव दृश्य १' },
    category: 'general',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102999/village1_fu6cin.jpg',
    date: '2026-02-21',
    order: 1,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Village Scene 2', mr: 'गाव दृश्य २' },
    category: 'general',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776103007/village2_at2l2l.jpg',
    date: '2026-02-21',
    order: 2,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Village Scene 3', mr: 'गाव दृश्य ३' },
    category: 'heritage',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776103012/village3_pgnsnr.jpg',
    date: '2026-02-21',
    order: 3,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'School 1 - Classrooms & Students', mr: 'शाळा १ - प्राथमिक शाळा वर्ग' },
    category: 'general',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102983/school1_rlar9z.jpg',
    date: '2026-02-21',
    order: 4,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'School 2 - Playground Activities', mr: 'शाळा २ - शाळेच्या मैदानावर खेळाडू' },
    category: 'general',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102991/school2_hk7opl.jpg',
    date: '2026-02-21',
    order: 5,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'School 3 - Ganpati Celebration', mr: 'शाळा ३ - विद्यार्थ्यांचा गणपती उत्सव' },
    category: 'festivals',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102989/school3_hjssd1.jpg',
    date: '2026-02-21',
    order: 6,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'School 4 - Sports Competition', mr: 'शाळा ४ - मैदानी स्पर्धा' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102989/school4_vi2s4p.jpg',
    date: '2026-02-21',
    order: 7,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'School 5 - Ganeshotsav', mr: 'शाळा ५ - गणेशोत्सव साजरा' },
    category: 'festivals',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102989/school5_stuehx.jpg',
    date: '2026-02-21',
    order: 8,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'School 6 - Campus Photograph', mr: 'शाळा ६ - शाळेच्या परिसरातील छायाचित्र' },
    category: 'general',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102992/school6_bxs7a9.jpg',
    date: '2026-02-21',
    order: 9,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'School 7 - Student Program', mr: 'शाळा ७ - विद्यार्थी व शिक्षक कार्यक्रम' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776103000/school7_epk11r.jpg',
    date: '2026-02-21',
    order: 10,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'School 8 - Annual Meet', mr: 'शाळा ८ - वार्षिक स्नेहसंमेलन' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102997/school8_icmgel.jpg',
    date: '2026-02-21',
    order: 11,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'School 9 - New Building Inauguration', mr: 'शाळा ९ - नवीन शाळा इमारतीचे उद्घाटन' },
    category: 'development',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776103001/school9_ewdnmg.jpg',
    date: '2026-02-21',
    order: 12,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Event 1 - Cultural Program', mr: 'कार्यक्रम १ - गावातील सांस्कृतिक कार्यक्रम' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102946/event1_fy3mvw.jpg',
    date: '2026-02-21',
    order: 13,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Event 2 - Gram Sabha & Sarpanch Speech', mr: 'कार्यक्रम २ - ग्रामसभा व सरपंचांचे भाषण' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102945/event2_es37kz.jpg',
    date: '2026-02-21',
    order: 14,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Event 3 - Community Participation', mr: 'कार्यक्रम ३ - गावकऱ्यांचा सहभागी कार्यक्रम' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102945/event3_vi3kxa.jpg',
    date: '2026-02-21',
    order: 15,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Event 4 - Social Initiative', mr: 'कार्यक्रम ४ - सामाजिक उपक्रम' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102951/event4_bbgje1.jpg',
    date: '2026-02-21',
    order: 16,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Event 5 - Youth Cultural Program', mr: 'कार्यक्रम ५ - युवकांचा सांस्कृतिक कार्यक्रम' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102948/event5_l9uxa6.jpg',
    date: '2026-02-21',
    order: 17,
  },
  {
    siteCode: 'gpgankhaira',
    title: { en: 'Event 6 - Village Festival', mr: 'कार्यक्रम ६ - गावातील उत्सव व जल्लोष' },
    category: 'festivals',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102949/event6_askfa0.jpg',
    date: '2026-02-21',
    order: 18,
  },

  // ================= KATANGI GALLERY (13 Cloudinary Photos) =================
  {
    siteCode: 'gpkatangi',
    title: { en: 'Village View 1 - Gram Panchayat Bhavan', mr: 'गाव दृश्य १ - ग्रामपंचायत भवन' },
    category: 'general',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111551/village1_afbr75.jpg',
    date: '2026-02-28',
    order: 1,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Village View 2 - Village Roads & Houses', mr: 'गाव दृश्य २ - गावातील रस्ता व घरे' },
    category: 'general',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111552/village2_s4xor2.jpg',
    date: '2026-02-28',
    order: 2,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Village View 3 - Village Panorama', mr: 'गाव दृश्य ३ - रस्ते आणि गावकरी जीवन' },
    category: 'general',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111553/village3_danovy.jpg',
    date: '2026-02-28',
    order: 3,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Village View 4 - Farmlands', mr: 'गाव दृश्य ४ - शेतात राबणारे शेतकरी' },
    category: 'general',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111554/village4_rtcd8y.jpg',
    date: '2026-02-28',
    order: 4,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Village View 5 - Greenery', mr: 'गाव दृश्य ५ - हिरवीगार वातावरण' },
    category: 'general',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111556/village5_rr0uan.jpg',
    date: '2026-02-28',
    order: 5,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Health Camp 1', mr: 'आरोग्य शिबीर १' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111549/health1_ipb8rk.jpg',
    date: '2026-02-28',
    order: 6,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Development Work 1', mr: 'विकास काम १' },
    category: 'development',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111546/development-work1_odmcln.jpg',
    date: '2026-02-28',
    order: 7,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Development Work 2', mr: 'विकास काम २ - नवीन रस्ते व सोयी' },
    category: 'development',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111546/development-work2_e0gwid.jpg',
    date: '2026-02-28',
    order: 8,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Development Work 3', mr: 'विकास काम ३ - पायाभूत सुविधा' },
    category: 'development',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111546/development-work3_bn7dft.jpg',
    date: '2026-02-28',
    order: 9,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Development Work 4', mr: 'विकास काम ४ - नवीन इमारती व सुविधा' },
    category: 'development',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111548/development-work4_clqpcg.jpg',
    date: '2026-02-28',
    order: 10,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Development Work 5', mr: 'विकास काम ५ - रस्ते व ड्रेनेज सिस्टीम' },
    category: 'development',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111548/development-work5_rkyoge.jpg',
    date: '2026-02-28',
    order: 11,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Event 1 - Community Celebration', mr: 'कार्यक्रम १ - सामुदायिक उत्सव' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776112621/event1_smxhcy.jpg',
    date: '2026-02-28',
    order: 12,
  },
  {
    siteCode: 'gpkatangi',
    title: { en: 'Event 2 - Gram Sabha & Social Event', mr: 'कार्यक्रम २ - ग्रामसभा व सामाजिक कार्यक्रम' },
    category: 'events',
    imageUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776112621/event2_p0wwhe.jpg',
    date: '2026-02-28',
    order: 13,
  },
  ...RENGEPAR_GALLERY,
];

export const SEED_FACILITIES: FacilityData[] = [
  // ================= GANKHAIRA FACILITIES =================
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Zilla Parishad, Primary & Secondary Schools', mr: 'जिल्हा परिषद, प्राथमिक व माध्यमिक शाळा' },
    category: 'education',
    description: {
      en: '1 Zilla Parishad School, 1 Primary School, 1 Secondary School, and 4 Anganwadi centers.',
      mr: '१ जिल्हा परिषद शाळा, १ प्राथमिक शाळा, १ माध्यमिक शाळा आणि ४ आंगणवाडी केंद्रे.',
    },
    count: 7,
    location: 'Gankhaira, Tal. Goregaon',
    photoUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776102983/school1_rlar9z.jpg',
    order: 1,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Health & Wellness Facilities', mr: 'आरोग्य व वेलनेस सुविधा' },
    category: 'health',
    description: {
      en: 'Primary Health Center (1), Sub-Center (1), Wellness Center (1), and Clinics (2).',
      mr: 'प्राथमिक आरोग्य केंद्र (१), उपकेंद्र (१), वेलनेस सेंटर (१) आणि दवाखाने (२).',
    },
    count: 5,
    location: 'Gankhaira',
    order: 2,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Drinking Water & Agricultural Water Resources', mr: 'पाणी संसाधने (हातपंप, विहिरी व तलाव)' },
    category: 'water',
    description: {
      en: '34 Handpumps, 140 Borewells, 110 Private Wells, 9 Government Wells, and 9 village ponds (Kholbodi, Piparbodi, Sindhi Pond, Gankhaira Pond, etc.).',
      mr: '३४ हातपंप, १४० बोअरवेल, ११० खाजगी विहिरी, ९ सरकारी विहिरी आणि ९ तलाव/नाले (खोलबोडी, पिपरबोडी, सिंधी तलाव, गणखैरा तलाव इ.).',
    },
    count: 293,
    location: 'Gankhaira Village Boundary',
    order: 3,
  },
  {
    siteCode: 'gpgankhaira',
    name: { en: 'Village Industries & Digital CSC Center', mr: 'गावातील उद्योग व डिजिटल CSC केंद्र' },
    category: 'community',
    description: {
      en: '13 Rice Mills, 1 Tire Company, Post Office (1), Talathi Office (1), and GP Digital Office (Computer, Laptop, Scanner, Printer, WiFi-Fiber, CSC).',
      mr: '१३ राईस मिल, १ टायर कंपनी, पोस्ट ऑफिस (१), तलाठी कार्यालय (१) व ग्रामपंचायत डिजिटल सेवा केंद्र (WiFi-Fiber, CSC).',
    },
    count: 16,
    location: 'Gankhaira',
    order: 4,
  },

  // ================= KATANGI FACILITIES =================
  {
    siteCode: 'gpkatangi',
    name: { en: 'Zilla Parishad School & Anganwadi Centres', mr: 'जिल्हा परिषद शाळा व अंगणवाडी केंद्रे' },
    category: 'education',
    description: {
      en: '1 Zilla Parishad Primary School and 4 Government Anganwadi Centres providing early childhood nutrition and education.',
      mr: '१ जिल्हा परिषद शाळा आणि ४ शासकीय अंगणवाडी केंद्रे (पोषण आहार व पूर्वप्राथमिक शिक्षण).',
    },
    count: 5,
    location: 'Katangi(Bk)',
    order: 1,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Primary Health Sub-Centre', mr: 'प्राथमिक आरोग्य उपकेंद्र' },
    category: 'health',
    description: {
      en: 'Primary health sub-center available in Katangi(Bk) for village healthcare, checkups, and immunization.',
      mr: 'गावात प्राथमिक आरोग्य उपकेंद्र उपलब्ध असून आरोग्य तपासणी व लसीकरण सेवा दिल्या जातात.',
    },
    count: 1,
    location: 'Katangi(Bk)',
    photoUrl: 'https://res.cloudinary.com/dxw81kno8/image/upload/q_auto/f_auto/v1776111549/health1_ipb8rk.jpg',
    order: 2,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Public Water Sources (Wells, Borewells & Springs)', mr: 'सार्वजनिक पाणी स्रोत (विहिरी, बोअरवेल व आड)' },
    category: 'water',
    description: {
      en: '6 Public Wells, 15 Public Borewells, and 3 Public Springs supplying clean water across the village.',
      mr: '६ सार्वजनिक विहिरी, १५ सार्वजनिक बोअरवेल आणि ३ सार्वजनिक आड.',
    },
    count: 24,
    location: 'Katangi(Bk)',
    order: 3,
  },
  {
    siteCode: 'gpkatangi',
    name: { en: 'Village Street Lighting Poles', mr: 'गावातील सार्वजनिक लाईट पोल' },
    category: 'energy',
    description: {
      en: '142 street light poles installed across wards for safe night illumination.',
      mr: 'गावातील सर्व प्रभागांमध्ये १४२ पथदिव्यांचे खांब बसविण्यात आले आहेत.',
    },
    count: 142,
    location: 'All Wards, Katangi(Bk)',
    order: 4,
  },
  ...RENGEPAR_FACILITIES,
];
