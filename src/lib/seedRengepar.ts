import {
  FacilityData,
  GalleryItemData,
  NoticeData,
  OfficialData,
  PageSectionData,
  SchemeData,
  ServiceData,
  WebsiteData,
} from '@/types';

export const RENGEPAR_SITE_CODE = 'rengepar_d';

export const RENGEPAR_SITE_ALIASES = new Set([
  'rengepar_d',
  'rengepar-d',
  'rengepard',
  'gprengepar',
  'gprengepard',
  'rengepar',
  'gprengepar.netlify.app',
]);

export function isRengeparSiteAlias(value: string | undefined | null): boolean {
  if (!value) return false;
  return RENGEPAR_SITE_ALIASES.has(value.trim().toLowerCase());
}

export const RENGEPAR_WEBSITE: WebsiteData = {
  name: 'Gram Panchayat Office Rengepar/D.',
  marathiName: 'ग्रामपंचायत कार्यालय रेंगेपार/द.',
  siteCode: RENGEPAR_SITE_CODE,
  domain: 'gprengepar.netlify.app',
  district: 'Gondia',
  taluka: 'Sadak/Arjuni',
  state: 'Maharashtra',
  pincode: '441807',
  lgdCode: '',
  contactEmail: 'gprenged@gmail.com',
  contactPhone: '8605817025',
  officeAddress: {
    en: 'Gram Panchayat Office Rengepar/D., Tal. Sadak/Arjuni, Dist. Gondia, Maharashtra',
    mr: 'ग्रामपंचायत कार्यालय रेंगेपार/द., ता. सडक/अर्जुनी, जि. गोंदिया, महाराष्ट्र',
  },
  logoUrl: 'https://gprengepar.netlify.app/images/gallery-panchayat.svg',
  emblemUrl:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Emblem_of_India.svg/300px-Emblem_of_India.svg.png',
  bannerUrl: 'https://gprengepar.netlify.app/images/hero-village.svg',
  socialLinks: {
    whatsapp: '918605817025',
  },
  isActive: true,
};

export function buildRengeparSections(siteCode = RENGEPAR_SITE_CODE): PageSectionData[] {
  return [
    /* ================= HOME PAGE SECTIONS ================= */
    {
      siteCode,
      page: 'home',
      sectionKey: 'hero',
      name: 'Hero Banner',
      title: {
        en: 'Gram Panchayat Office Rengepar/D.',
        mr: 'ग्रामपंचायत कार्यालय रेंगेपार/द.',
      },
      subtitle: {
        en: 'Service, Development & Progress of Our Village',
        mr: 'आमच्या गावाची सेवा, विकास आणि प्रगती',
      },
      content: {
        en: 'All Gram Panchayat decisions, development works, government schemes and citizen services — now available at one click!',
        mr: 'आता ग्रामपंचायतीचे सर्व निर्णय, विकास कामे, शासकीय योजना आणि नागरिक सेवा — सर्व काही एका क्लिकवर उपलब्ध!',
      },
      media: [
        {
          url: 'https://gprengepar.netlify.app/images/hero-village.svg',
          type: 'image',
          alt: 'Scenic Rengepar/D. Village View',
          caption: {
            en: 'Scenic view of Gram Panchayat Rengepar/D.',
            mr: 'निसर्गरम्य ग्रामपंचायत रेंगेपार/द. परिसर',
          },
        },
      ],
      data: {
        primaryBtnText: { en: 'View Services', mr: 'सेवा पहा' },
        primaryBtnUrl: '/services',
        secondaryBtnText: { en: 'Contact Us', mr: 'संपर्क करा' },
        secondaryBtnUrl: '/contact',
        badgeText: {
          en: 'Tal. Sadak/Arjuni, Dist. Gondia, Maharashtra',
          mr: 'ता. सडक/अर्जुनी, जि. गोंदिया, महाराष्ट्र',
        },
        established: { en: '01-04-1949', mr: '०१-०४-१९४९' },
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'home',
      sectionKey: 'latest_notice_ticker',
      name: 'Latest Notice Ticker',
      title: {
        en: 'Latest Notices',
        mr: 'नवीनतम सूचना',
      },
      subtitle: {
        en: 'Live updates from Gram Panchayat Rengepar/D.',
        mr: 'ग्रामपंचायत रेंगेपार/द. कडून थेट सूचना',
      },
      content: {
        en: 'Regular Gram Sabha will be held at 11:00 AM at the Gram Panchayat Office. All citizens are requested to attend.',
        mr: 'ग्रामपंचायत कार्यालयात सकाळी ११.०० वाजता नियमित ग्रामसभा आयोजित करण्यात आली आहे. सर्व ग्रामस्थांनी उपस्थित राहावे.',
      },
      data: {
        isActive: true,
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
        en: 'Rengepar/D. Village Statistics',
        mr: 'रेंगेपार/द. गावाची आकडेवारी',
      },
      subtitle: {
        en: 'Demographic, agricultural, and village development statistics',
        mr: 'रेंगेपार/द. गावाची लोकसंख्या, क्षेत्रफळ आणि कृषी आकडेवारी',
      },
      content: {
        en: 'Established 01-04-1949 • Total Area 1001.61 Ha.R • Population 1,581 • 456 Families • 430 Farmers • 1,228 Registered Voters.',
        mr: 'स्थापना ०१-०४-१९४९ • एकूण क्षेत्रफळ १००१.६१ हे. आर • लोकसंख्या १,५८१ • ४५६ कुटुंबे • ४३० शेतकरी • १,२२८ मतदार.',
      },
      data: {
        stats: [
          {
            key: 'area',
            label: { en: 'Total Area', mr: 'एकूण क्षेत्रफळ' },
            value: '1001.61',
            unit: { en: 'Ha.R', mr: 'हे. आर' },
            icon: 'Map',
          },
          {
            key: 'population',
            label: { en: 'Population (2011)', mr: 'एकूण लोकसंख्या (२०११)' },
            value: '1,581',
            unit: { en: 'Citizens', mr: 'नागरिक' },
            icon: 'Users',
          },
          {
            key: 'families',
            label: { en: 'Total Families', mr: 'एकूण कुटुंब संख्या' },
            value: '456',
            unit: { en: 'Families', mr: 'कुटुंबे' },
            icon: 'Home',
          },
          {
            key: 'farmers',
            label: { en: 'Farmers', mr: 'शेतकरी संख्या' },
            value: '430',
            unit: { en: 'Farmers', mr: 'शेतकरी' },
            icon: 'Sprout',
          },
          {
            key: 'voters',
            label: { en: 'Registered Voters', mr: 'मतदार संख्या' },
            value: '1,228',
            unit: { en: 'Voters', mr: 'मतदार' },
            icon: 'Vote',
          },
          {
            key: 'cultivation',
            label: { en: 'Cultivation Area', mr: 'लागवड क्षेत्र' },
            value: '341.40',
            unit: { en: 'Hectares', mr: 'हेक्टर' },
            icon: 'Wheat',
          },
          {
            key: 'irrigated',
            label: { en: 'Irrigated Area', mr: 'बागायत क्षेत्र' },
            value: '270',
            unit: { en: 'Hectares', mr: 'हेक्टर' },
            icon: 'Droplets',
          },
          {
            key: 'light-poles',
            label: { en: 'Street Light Poles', mr: 'लाईट पोल' },
            value: '110',
            unit: { en: 'Poles', mr: 'खांब' },
            icon: 'Lightbulb',
          },
        ],
      },
      order: 3,
      isVisible: true,
    },
    {
      siteCode,
      page: 'home',
      sectionKey: 'officials_preview',
      name: 'Panchayat Leadership Showcase',
      title: {
        en: 'Panchayat Officials',
        mr: 'ग्रामपंचायत पदाधिकारी',
      },
      subtitle: {
        en: 'Officials dedicated to the development of Rengepar/D.',
        mr: 'रेंगेपार/द. गावाच्या विकासासाठी समर्पित असलेले पदाधिकारी',
      },
      content: {
        en: 'Led by Sarpanch Mrs. Vanita Vinayak Kore, Upsarpanch Mr. Naresh Kawalu Mauje, and Gram Panchayat Officer Ms. T. D. Tekam.',
        mr: 'सरपंच सौ. वनिता विनायक कोरे, उपसरपंच श्री. नरेश कवळू मौजे आणि ग्रामपंचायत अधिकारी कु. टी. डी. टेकाम यांच्या नेतृत्वाखाली कार्यरत.',
      },
      data: {
        sarpanch: {
          name: { en: 'Mrs. Vanita Vinayak Kore', mr: 'सौ. वनिता विनायक कोरे' },
          phone: '9284470638',
          message: {
            en: 'Together with villagers, we are building a clean, green, and progressive Rengepar/D.',
            mr: 'ग्रामस्थांच्या सहकार्याने स्वच्छ, हरित आणि प्रगतशील रेंगेपार/द. घडविण्यासाठी आम्ही कटिबद्ध आहोत.',
          },
        },
        gramsevak: {
          name: { en: 'Ms. T. D. Tekam', mr: 'कु. टी. डी. टेकाम' },
          phone: '8605817025',
          message: {
            en: 'Transparent administration and citizen-first digital service delivery.',
            mr: 'पारदर्शक प्रशासन आणि नागरिकांसाठी तत्पर डिजिटल सेवा.',
          },
        },
      },
      order: 4,
      isVisible: true,
    },

    /* ================= ABOUT US PAGE SECTIONS ================= */
    {
      siteCode,
      page: 'about',
      sectionKey: 'history',
      name: 'About the Village',
      title: {
        en: 'About Gram Panchayat Rengepar/D.',
        mr: 'ग्रामपंचायत रेंगेपार/द. विषयी',
      },
      subtitle: {
        en: 'Rengepar/D. is a scenic and progressive village located in Sadak/Arjuni taluka of Gondia district. Surrounded by forests, farmlands, and a pleasant climate, the village stands as an inspiring example of rural beauty.',
        mr: 'रेंगेपार/द. हे गोंदिया जिल्ह्यातील सडक/अर्जुनी तालुक्यात वसलेले एक निसर्गरम्य आणि प्रगतशील गाव आहे. जंगले, शेतशिवार आणि आल्हाददायक हवामान यामुळे हे गाव ग्रामीण सौंदर्याचं उत्कृष्ट उदाहरण मानलं जातं.',
      },
      content: {
        en: 'Rengepar/D. is a beautiful, lush green, and culturally rich village in Sadak/Arjuni taluka of Gondia district. Surrounded by hills, farmlands, and rich natural scenery, it offers a true reflection of rural Maharashtra. The residents are hardworking, humble, and live in harmony. Agriculture is the main occupation, with sugarcane, rice (paddy), and vegetables cultivated extensively, alongside dairy farming and small enterprises.\n\nRengepar/D. Gram Panchayat continuously works toward the holistic development of the village across education, health, sanitation, water supply, and infrastructure. Every citizen actively participates in achieving the mission of “Clean Village – Green Village”.\n\nWith citizen participation and innovation, Rengepar/D. Gram Panchayat is committed to building a modern, clean, and self-reliant village.',
        mr: 'रेंगेपार/द. हे गोंदिया जिल्ह्यातील सडक/अर्जुनी तालुक्यातील एक सुंदर, हिरवेगार आणि संस्कृतीसमृद्ध गाव आहे. गावाच्या सभोवताल डोंगर, शेतशिवार आणि निसर्गसंपन्न परिसर असल्याने हे ठिकाण ग्रामीण महाराष्ट्राचं खऱ्या अर्थानं दर्शन घडवतं. शेती हा येथील मुख्य व्यवसाय असून ऊस, तांदूळ आणि भाजीपाला ही पिकं मोठ्या प्रमाणावर घेतली जातात. तसेच काही ग्रामस्थ दुग्धव्यवसाय आणि लघुउद्योगात कार्यरत आहेत.\n\nरेंगेपार/द. ग्रामपंचायत गावाच्या सर्वांगीण विकासासाठी सातत्याने प्रयत्नशील आहे. शिक्षण, आरोग्य, स्वच्छता, पाणीपुरवठा आणि पायाभूत सुविधा या क्षेत्रांमध्ये ग्रामपंचायतीने अनेक उपक्रम राबवले आहेत. “स्वच्छ गाव – हरित गाव” हे ध्येय साध्य करण्यासाठी गावातील प्रत्येक नागरिक सक्रिय सहभाग घेतो.\n\nग्रामस्थांच्या सहभागातून रेंगेपार/द. ग्रामपंचायत आधुनिक, स्वच्छ आणि आत्मनिर्भर गाव बनवण्याचं स्वप्न पूर्ण करण्यासाठी कटिबद्ध आहे.',
      },
      media: [
        {
          url: 'https://gprengepar.netlify.app/images/hero-village.svg',
          type: 'image',
          alt: 'Rengepar/D. Village',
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
        en: 'Location & Connectivity',
        mr: 'स्थान व दळणवळण सुविधा',
      },
      subtitle: {
        en: 'Approx. 5-7 km from Sadak/Arjuni • ST Bus & Saundad Railway Station (~13 km)',
        mr: 'सडक/अर्जुनीपासून अंदाजे ५ ते ७ कि.मी. • एस.टी. बस व सौंदड रेल्वे स्थानक (~१३ कि.मी.)',
      },
      content: {
        en: 'Rengepar/D. is a scenic rural village in Sadak/Arjuni taluka of Gondia district, Maharashtra, about 5 to 7 km from Sadak/Arjuni town. Total geographical area is 1001.61 Hectare Are with a population of 1,581. Regular MSRTC (ST) buses serve the Arjuni–Shenda–Deori route, private bus service is available within 6+ km, and Saundad railway station is ~13 km away connecting Gondia, Chandrapur, and Nagpur. For medical care, residents visit Sadak/Arjuni or Dalli.',
        mr: 'रेंगेपार/द. हे गोंदिया जिल्ह्यातील सडक/अर्जुनी तालुक्यात वसलेले गाव असून सडक/अर्जुनी शहरापासून अंदाजे ५ ते ७ कि.मी. अंतरावर आहे. गावातून अर्जुनी ते शेंडा ते देवरी या मार्गावर एस.टी. बससेवा चालते. जवळचे प्रमुख रेल्वे स्थानक सौंदड सुमारे १३ कि.मी. अंतरावर असून गोंदिया, चंद्रपूर, नागपूर प्रवास सुलभ होतो. उपचारांसाठी नागरिक सडक/अर्जुनी किंवा दल्ली येथे जातात.',
      },
      data: {
        publicBus: { en: 'Available in village (Arjuni–Shenda–Deori)', mr: 'गावात उपलब्ध (अर्जुनी–शेंडा–देवरी)' },
        privateBus: { en: 'Available within 6+ km', mr: '६+ कि.मी. अंतर्गत उपलब्ध' },
        railway: { en: 'Available within 13 km (Saundad)', mr: '१३ कि.मी. अंतर्गत उपलब्ध (सौंदड)' },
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
        en: 'Our Guiding Vision & Efforts',
        mr: 'आमचा मार्गदर्शक दृष्टीकोन आणि प्रयत्न',
      },
      subtitle: {
        en: '“Building a clean, educated, capable, and self-reliant village is our guiding vision.”',
        mr: '“स्वच्छ, सुशिक्षित, सक्षम व स्वावलंबी गाव निर्माण करणे हाच आमचा दृष्टीकोन आहे.”',
      },
      content: {
        en: 'We hold a vision of comprehensive, sustainable, and inclusive village growth—striving to build an ideal, well-governed village providing every citizen basic amenities, education, healthcare, safety, and opportunity.\n\nOur Mission:\n1. Targeted initiatives for women, children, senior citizens, and vulnerable groups.\n2. Transparent and effective execution of all government schemes.\n3. Continuous upgrade of roads, water, electricity, health, and sanitation.\n4. Conservation of natural resources and eco-friendly practices.\n5. Strengthening democratic values through Gram Sabha meetings.',
        mr: 'गावाचा सर्वांगीण, शाश्वत आणि समावेशक विकास साधण्याचा दृष्टीकोन बाळगते. प्रत्येक नागरिकाला मुलभूत सुविधा, शिक्षण, आरोग्य, सुरक्षितता आणि विकासाच्या संधी पुरवणारे आदर्श व सुशासित गाव घडवणे.\n\nध्येय:\n१. महिला, मुलं, ज्येष्ठ नागरिक व दुर्बल घटकांसाठी विशेष उपक्रम राबवणे.\n२. सर्व सरकारी योजना पारदर्शकपणे व प्रभावीपणे राबवणे.\n३. रस्ते, पाणी, वीज, आरोग्य व स्वच्छता या सुविधांमध्ये सातत्यपूर्ण सुधारणा.\n४. नैसर्गिक संसाधनांचे संवर्धन व पर्यावरणपूरक उपाययोजना.\n५. ग्रामसभेच्या माध्यमातून लोकसहभाग वाढवणे.',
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
        en: 'Elected body and village administration serving Rengepar/D.',
        mr: 'रेंगेपार/द. गावाच्या सेवेसाठी कार्यरत निर्वाचित सदस्य व कर्मचारी',
      },
      content: {
        en: '3 Key Officials (Sarpanch, Upsarpanch, Gram Panchayat Officer), 7 Gram Panchayat Members, and 3 Panchayat Staff (Computer Operator, Peon, Gram Rojgar Sevak).',
        mr: '३ प्रमुख पदाधिकारी (सरपंच, उपसरपंच, ग्रामपंचायत अधिकारी), ७ ग्रामपंचायत सदस्य आणि ३ कर्मचारी (संगणक परिचालक, ग्राप शिपाई, ग्राम रोजगार सेवक).',
      },
      order: 4,
      isVisible: true,
    },

    /* ================= OTHER PAGES ================= */
    {
      siteCode,
      page: 'notices',
      sectionKey: 'header',
      name: 'Notices Page Header',
      title: { en: 'Notices & Announcements', mr: 'सूचना व जाहिराती' },
      subtitle: {
        en: 'Official circulars, Gram Sabha schedules, tax appeals, and community drives of Rengepar/D.',
        mr: 'ग्रामपंचायत रेंगेपार/द. कडून प्रसिद्ध होणाऱ्या अधिकृत सूचना, ग्रामसभा वेळापत्रक व उपक्रम',
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'schemes',
      sectionKey: 'header',
      name: 'Schemes Page Header',
      title: { en: 'Government Welfare Schemes', mr: 'शासकीय कल्याणकारी योजना' },
      subtitle: {
        en: '13 Central & State schemes covering agriculture, housing, women & child welfare, education, and social security',
        mr: 'कृषी, गृहनिर्माण, महिला व बालविकास, शिक्षण आणि सामाजिक सुरक्षा या क्षेत्रांतील १३ शासकीय योजना',
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'services',
      sectionKey: 'header',
      name: 'Services Page Header',
      title: { en: 'Gram Panchayat Citizen Services', mr: 'ग्रामपंचायत नागरिक सेवा' },
      subtitle: {
        en: 'Certificates, housing support, water supply, electricity NOC, education, social security, and tax services',
        mr: 'प्रमाणपत्रे, घरकुल सहाय्य, पाणीपुरवठा, वीज NOC, शिक्षण, सामाजिक सुरक्षा व कर सेवा',
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'gallery',
      sectionKey: 'header',
      name: 'Gallery Page Header',
      title: { en: 'Village Photo Gallery', mr: 'रेंगेपार/द. छायाचित्र दालन' },
      subtitle: {
        en: 'Rengepar/D. in Sadak/Arjuni taluka is recognized as a vibrant, progressive village.',
        mr: 'गोंदिया जिल्ह्याच्या सडक/अर्जुनी तालुक्यातील रेंगेपार/द. गावातील विकासकामे व उपक्रम.',
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'facilities',
      sectionKey: 'header',
      name: 'Facilities Page Header',
      title: { en: 'Village Infrastructure & Facilities', mr: 'गावातील सुविधा व संसाधने' },
      subtitle: {
        en: '1 ZP School, 3 Anganwadis, 1 Post Office, 1 Talathi Office, 6 Public Borewells, 1 Public Well & 110 Light Poles',
        mr: '१ जि.प. शाळा, ३ अंगणवाडी, १ पोस्ट ऑफिस, १ तलाठी ऑफिस, ६ सार्वजनिक बोअर, १ आड व ११० लाईट पोल',
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'contact',
      sectionKey: 'header',
      name: 'Contact Page Header',
      title: { en: 'Contact Gram Panchayat Office', mr: 'ग्रामपंचायत कार्यालयाशी संपर्क' },
      subtitle: {
        en: 'Reach out for citizen services, certificates, scheme guidance, or village feedback',
        mr: 'आम्हाला तुमच्या प्रश्नांची उत्तरे द्यायला व नागरिकांना सहाय्य करायला नेहमी आवडेल',
      },
      data: {
        googleMapsUrl:
          'https://www.google.com/maps/search/?api=1&query=Rengepar+Sadak+Arjuni+Gondia+Maharashtra',
        mapsEmbedUrl:
          'https://maps.google.com/maps?q=Sadak%20Arjuni%20Gondia%20Maharashtra&t=&z=12&ie=UTF8&iwloc=&output=embed',
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'header_footer',
      sectionKey: 'header_settings',
      name: 'Header & Office Timings Settings',
      title: {
        en: 'Gram Panchayat Office Rengepar/D.',
        mr: 'ग्रामपंचायत कार्यालय रेंगेपार/द.',
      },
      subtitle: {
        en: 'Tal. Sadak/Arjuni, Dist. Gondia, Maharashtra',
        mr: 'ता. सडक/अर्जुनी, जि. गोंदिया, महाराष्ट्र',
      },
      data: {
        tollFreeNumber: '8605817025',
        officeTimings: {
          en: '10:00 AM to 5:00 PM',
          mr: 'सकाळी १०.०० ते सायं. ५.००',
        },
        established: { en: '01-04-1949', mr: '०१-०४-१९४९' },
      },
      order: 1,
      isVisible: true,
    },
    {
      siteCode,
      page: 'header_footer',
      sectionKey: 'footer_settings',
      name: 'Footer Settings',
      title: {
        en: 'Gram Panchayat Office Rengepar/D.',
        mr: 'ग्रामपंचायत कार्यालय रेंगेपार/द.',
      },
      subtitle: {
        en: 'Service, Development & Progress of Our Village',
        mr: 'आमच्या गावाची सेवा, विकास आणि प्रगती',
      },
      content: {
        en: '© 2026 Gram Panchayat Office Rengepar/D. All rights reserved.',
        mr: '© २०२६ ग्रामपंचायत कार्यालय रेंगेपार/द. सर्व हक्क राखीव.',
      },
      data: {
        officialLinks: [
          { label: { mr: 'महाराष्ट्र शासन', en: 'Government of Maharashtra' }, href: 'https://www.maharashtra.gov.in/' },
          { label: { mr: 'पंचायती राज मंत्रालय', en: 'Ministry of Panchayati Raj' }, href: 'https://panchayat.gov.in/' },
          { label: { mr: 'गोंदिया जिल्हा प्रशासन', en: 'Gondia District Administration' }, href: 'https://gondia.gov.in/' },
          { label: { mr: 'आपले सरकार पोर्टल', en: 'Aaple Sarkar Portal' }, href: 'https://aaplesarkar.mahaonline.gov.in/' },
        ],
      },
      order: 2,
      isVisible: true,
    },
  ];
}

export const RENGEPAR_OFFICIALS: OfficialData[] = [
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'सौ. वनिता विनायक कोरे', en: 'Mrs. Vanita Vinayak Kore' },
    designation: { mr: 'सरपंच', en: 'Sarpanch' },
    roleCategory: 'sarpanch',
    phone: '9284470638',
    order: 1,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'श्री. नरेश कवळू मौजे', en: 'Mr. Naresh Kawalu Mauje' },
    designation: { mr: 'उपसरपंच', en: 'Upsarpanch' },
    roleCategory: 'upsarpanch',
    phone: '9552804519',
    order: 2,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'कु. टी. डी. टेकाम', en: 'Ms. T. D. Tekam' },
    designation: { mr: 'ग्रामपंचायत अधिकारी', en: 'Gram Panchayat Officer' },
    roleCategory: 'gramsevak',
    phone: '8605817025',
    email: 'gprenged@gmail.com',
    order: 3,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'श्री. राजरतन रायभान डोंगरवार', en: 'Mr. Rajaratan Raibhan Dongarwar' },
    designation: { mr: 'ग्रामपंचायत सदस्य', en: 'Gram Panchayat Member' },
    roleCategory: 'ward_member',
    phone: '9545155414',
    order: 4,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'श्री. राहुल हेमराज कोरे', en: 'Mr. Rahul Hemraj Kore' },
    designation: { mr: 'ग्रामपंचायत सदस्य', en: 'Gram Panchayat Member' },
    roleCategory: 'ward_member',
    phone: '8999164711',
    order: 5,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'सौ. लतीपा शिवदास कुंभरे', en: 'Mrs. Latipa Shivdas Kumbhare' },
    designation: { mr: 'ग्रामपंचायत सदस्य', en: 'Gram Panchayat Member' },
    roleCategory: 'ward_member',
    phone: '',
    order: 6,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'सौ. कुंदा हेमराज डोंगरवार', en: 'Mrs. Kunda Hemraj Dongarwar' },
    designation: { mr: 'ग्रामपंचायत सदस्य', en: 'Gram Panchayat Member' },
    roleCategory: 'ward_member',
    phone: '',
    order: 7,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'सौ. पंचफुला राजकुमार सयाम', en: 'Mrs. Panchphula Rajkumar Sayam' },
    designation: { mr: 'ग्रामपंचायत सदस्य', en: 'Gram Panchayat Member' },
    roleCategory: 'ward_member',
    phone: '',
    order: 8,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'सौ. रोहिणी रवींद्र रंगारी', en: 'Mrs. Rohini Ravindra Rangari' },
    designation: { mr: 'ग्रामपंचायत सदस्य', en: 'Gram Panchayat Member' },
    roleCategory: 'ward_member',
    phone: '',
    order: 9,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'सौ. अस्मिता अभिमन कोकोडे', en: 'Mrs. Asmita Abhiman Kokode' },
    designation: { mr: 'ग्रामपंचायत सदस्य', en: 'Gram Panchayat Member' },
    roleCategory: 'ward_member',
    phone: '',
    order: 10,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'देविदास तेजराम बोहरे', en: 'Devidas Tejram Bohare' },
    designation: { mr: 'संगणक परिचालक', en: 'Computer Operator' },
    roleCategory: 'staff',
    phone: '7020565846',
    order: 11,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'देवानंद हरिचंद मेश्राम', en: 'Devanand Harichand Meshram' },
    designation: { mr: 'ग्राप शिपाई', en: 'Gram Panchayat Peon' },
    roleCategory: 'staff',
    phone: '9168309748',
    order: 12,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'किशोर प्रीमलाल उईके', en: 'Kishor Primlal Uike' },
    designation: { mr: 'ग्राम रोजगार सेवक', en: 'Gram Rojgar Sevak' },
    roleCategory: 'staff',
    phone: '7030262630',
    order: 13,
    isActive: true,
  },
];

export const RENGEPAR_NOTICES: NoticeData[] = [
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: {
      mr: 'नियमित ग्रामसभा व विकास कामांचा आढावा बैठक',
      en: 'Regular Gram Sabha & Village Development Review Meeting',
    },
    description: {
      mr: 'ग्रामपंचायत रेंगेपार/द. मधील सर्व नागरिकांना कळविण्यात येते की, गावातील पायाभूत सुविधा, प्रधानमंत्री आवास योजना लाभार्थी यादी व स्वच्छता मोहिमेबाबत चर्चा करण्यासाठी ग्रामपंचायत कार्यालयात सकाळी ११.०० वाजता ग्रामसभा आयोजित करण्यात आली आहे. तरी गावातील सर्व महिला, पुरुष व ज्येष्ठ नागरिकांनी मोठ्या संख्येने उपस्थित राहावे.',
      en: 'All residents of Gram Panchayat Rengepar/D. are informed that a Gram Sabha will be held at 11:00 AM at the Gram Panchayat Office to discuss village infrastructure, PMAY beneficiary updates, and cleanliness drives. All citizens are requested to attend.',
    },
    category: 'important',
    publishDate: '2026-03-20',
    isPinned: true,
    status: 'published',
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: {
      mr: '“स्वच्छ गाव – हरित गाव” विशेष स्वच्छता व वृक्षारोपण मोहीम',
      en: '“Clean Village – Green Village” Sanitation & Tree Plantation Drive',
    },
    description: {
      mr: 'रेंगेपार/द. ग्रामपंचायत अंतर्गत “स्वच्छ गाव – हरित गाव” उपक्रमांतर्गत गावातील मुख्य रस्ते, शाळा परिसर व सार्वजनिक बोअरवेल परिसरात स्वच्छता व वृक्षारोपण मोहीम राबविण्यात येत आहे. सर्व ग्रामस्थांनी ओला व सुका कचरा विलगीकरण करून स्वच्छता मोहिमेत सक्रिय सहभाग नोंदवावा.',
      en: "Under Rengepar/D. Gram Panchayat's Clean & Green Village drive, sanitation and sapling plantation activities are underway across main roads, the school campus, and public borewell areas. Citizens are requested to segregate wet and dry waste.",
    },
    category: 'general',
    publishDate: '2026-03-15',
    isPinned: false,
    status: 'published',
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: {
      mr: 'घरपट्टी व मालमत्ता कर भरणा आवाहन',
      en: 'Property & House Tax Payment Notice',
    },
    description: {
      mr: 'ग्रामपंचायत रेंगेपार/द. मधील सर्व करदात्यांना विनंती करण्यात येते की, गावातील लाईट पोल देखभाल, स्वच्छता व सार्वजनिक सुविधांसाठी आपला वार्षिक घरपट्टी व मालमत्ता कर कार्यालयीन वेळेत (सकाळी १०.०० ते सायं. ५.००) ग्रामपंचायत कार्यालयात भरून रीतसर पावती घ्यावी.',
      en: 'All taxpayers of Rengepar/D. are requested to pay their annual house and property tax during office hours (10:00 AM to 5:00 PM) at the Gram Panchayat office and collect the official receipt.',
    },
    category: 'important',
    publishDate: '2026-03-10',
    isPinned: true,
    status: 'published',
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: {
      mr: 'शासकीय योजना व प्रमाणपत्र अर्जांसाठी आवश्यक कागदपत्रे',
      en: 'Required Documents for Government Schemes & Certificates',
    },
    description: {
      mr: 'नागरिकांच्या सोयीसाठी जन्म-मृत्यू नोंदणी, प्रधानमंत्री आवास योजना (ग्रामीण), संजय गांधी निराधार योजना व इतर शासकीय योजनांची माहिती ग्रामपंचायत कार्यालयात उपलब्ध आहे. अधिक माहितीसाठी कार्यालयीन वेळेत ८६०५८१७०२५ वर संपर्क साधावा.',
      en: 'For citizen convenience, support for Birth/Death registration, PMAY-G, Sanjay Gandhi Niradhar Yojana, and other schemes is available at the Gram Panchayat office. Contact 8605817025 during office hours.',
    },
    category: 'general',
    publishDate: '2026-03-05',
    isPinned: false,
    status: 'published',
  },
];

export const RENGEPAR_SCHEMES: SchemeData[] = [
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'प्रधानमंत्री कृषी सिंचन योजना', en: 'Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)' },
    shortDescription: {
      mr: 'शेतकऱ्यांना सिंचन सुविधा उपलब्ध करून देऊन जलसंधारण वाढवणे आणि कृषी उत्पादनक्षमता सुधारवणे.',
      en: 'Aims to expand irrigation coverage, improve water conservation, and enhance agricultural productivity for farmers.',
    },
    category: 'agriculture',
    sponsor: 'central',
    eligibility: { mr: 'सर्व पात्र शेतकरी', en: 'All eligible farmers' },
    benefits: {
      mr: 'ठिबक व तुषार सिंचनासाठी अनुदान व शेतातील जलसंधारण कामांना प्राधान्य.',
      en: 'Subsidies for drip & sprinkler irrigation and priority for on-farm water conservation.',
    },
    requiredDocuments: ['Aadhaar Card', '7/12 Extract', 'Bank Passbook'],
    isActive: true,
    order: 1,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'राष्ट्रीय अन्न सुरक्षा अभियान (NFSA)', en: 'National Food Security Mission (NFSA)' },
    shortDescription: {
      mr: 'शेती उत्पादनात वृद्धी करून अन्नसुरक्षा मजबूत करणे आणि शेतकऱ्यांचे उत्पन्न वाढवणे.',
      en: "Designed to increase crop production, strengthen food security, and boost farmers' income.",
    },
    category: 'agriculture',
    sponsor: 'central',
    eligibility: { mr: 'धान व भात उत्पादक शेतकरी', en: 'Paddy and staple crop farmers' },
    benefits: {
      mr: 'सुधारित बियाणे व कृषी तंत्रज्ञान सहाय्य आणि भात पिकाची उत्पादकता वाढ.',
      en: 'Support for improved seeds & farming methods and higher yield for paddy and staple crops.',
    },
    requiredDocuments: ['Aadhaar Card', '7/12 Extract'],
    isActive: true,
    order: 2,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'जलयुक्त शिवार अभियान', en: 'Jalyukt Shivar Abhiyan' },
    shortDescription: {
      mr: 'शेतात जलसंधारण वाढवून शेतीचा विकास, पाणी साठवण आणि कृषी उत्पादनाची वृद्धी.',
      en: 'Focuses on rainwater harvesting, groundwater recharge, and water storage to support sustainable agriculture.',
    },
    category: 'agriculture',
    sponsor: 'state',
    eligibility: { mr: 'गाव शिवार व शेतकरी गट', en: 'Village watershed & farmers' },
    benefits: {
      mr: 'भूजल पातळी वाढविण्यासाठी बंधारे व शेततळी आणि उन्हाळ्यातील पाणीटंचाईवर मात.',
      en: 'Check dams and farm ponds for groundwater recharge and drought resilience during dry months.',
    },
    requiredDocuments: ['Gram Sabha Resolution', '7/12 Extract'],
    isActive: true,
    order: 3,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'स्मार्ट ग्राम योजना', en: 'Smart Gram Yojana' },
    shortDescription: {
      mr: 'ग्रामीण भागातील पायाभूत सुविधा, स्वच्छता, डिजिटलीकरण, जलसंधारण आणि सामाजिक विकास.',
      en: 'Implemented to upgrade village infrastructure, sanitation, digitization, water conservation, and community development.',
    },
    category: 'social_welfare',
    sponsor: 'state',
    eligibility: { mr: 'रेंगेपार/द. ग्रामपंचायत व नागरिक', en: 'Gram Panchayat & villagers' },
    benefits: {
      mr: 'स्वच्छता, एलईडी दिवे, डिजिटल सेवा, हरित गाव व पर्यावरण संवर्धन.',
      en: 'Cleanliness, LED street lighting, digital governance, tree plantation, and eco-friendly village practices.',
    },
    requiredDocuments: ['Gram Panchayat Plan'],
    isActive: true,
    order: 4,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'प्रधानमंत्री आवास योजना (ग्रामीण)', en: 'Pradhan Mantri Awas Yojana (Gramin)' },
    shortDescription: {
      mr: 'गरजू लोकांना सुरक्षित, गुणवत्तापूर्ण आणि कमी खर्चात पक्के घर उपलब्ध करून देणारी योजना.',
      en: 'Central government housing scheme providing safe, durable, and affordable pucca houses to eligible rural families.',
    },
    category: 'housing',
    sponsor: 'central',
    eligibility: { mr: 'SECC / आवास+ यादीतील पात्र कुटुंबे', en: 'Eligible rural families in PMAY-G list' },
    benefits: {
      mr: 'पक्के घर बांधकामासाठी थेट आर्थिक सहाय्य तसेच शौचालय व मूलभूत सुविधा.',
      en: 'Direct financial assistance for pucca house construction with integrated sanitation and amenities.',
    },
    requiredDocuments: ['Aadhaar Card', 'Ration Card', 'Bank Passbook', '8-A Extract'],
    isActive: true,
    order: 5,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'स्वच्छ भारत मिशन (ग्रामीण)', en: 'Swachh Bharat Mission (Gramin)' },
    shortDescription: {
      mr: 'गावातील स्वच्छता, वैयक्तिक व सार्वजनिक शौचालये, घनकचरा व सांडपाणी व्यवस्थापन.',
      en: 'Promotes village sanitation, household & community toilets, and solid-liquid waste management.',
    },
    category: 'housing',
    sponsor: 'central',
    eligibility: { mr: 'सर्व ग्रामस्थ कुटुंबे', en: 'All rural households' },
    benefits: {
      mr: 'कचरा व सांडपाणी व्यवस्थापन प्रणाली आणि सार्वजनिक स्वच्छता व आरोग्य सुधारणा.',
      en: 'Solid and liquid waste management, cleaner public spaces, and better community health.',
    },
    requiredDocuments: ['Aadhaar Card', 'Bank Passbook'],
    isActive: true,
    order: 6,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: {
      mr: 'महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार हमी योजना (MGNREGA)',
      en: 'Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)',
    },
    shortDescription: {
      mr: 'ग्रामीण भागातील कुटुंबांना वार्षिक किमान १०० दिवसांचा रोजगार आणि आर्थिक सुरक्षा.',
      en: 'Guarantees at least 100 days of wage employment per financial year to rural households.',
    },
    category: 'employment',
    sponsor: 'central',
    eligibility: { mr: 'जॉब कार्ड धारक ग्रामस्थ', en: 'Rural adult job card holders' },
    benefits: {
      mr: 'वार्षिक किमान १०० दिवसांचा रोजगार व गावातील रस्ते, बांधकाम व जलसंधारण कामे.',
      en: 'Minimum 100 days guaranteed wage employment and creation of village roads & water structures.',
    },
    requiredDocuments: ['Job Card', 'Aadhaar Card', 'Bank Account'],
    isActive: true,
    order: 7,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'सावित्रीबाई फुले महिला योजना', en: 'Savitribai Phule Women Empowerment Scheme' },
    shortDescription: {
      mr: 'महिलांना आर्थिक सक्षमतेसाठी स्वरोजगार, कर्ज व व्यवसाय सुरू करण्यास मदत.',
      en: 'Supports women with self-employment opportunities, credit access, and small business development.',
    },
    category: 'women_child',
    sponsor: 'state',
    eligibility: { mr: 'गावातील महिला व ६ महिला बचत गट', en: 'Village women & SHG groups' },
    benefits: {
      mr: 'महिला बचत गटांना व्यवसाय व कर्ज सहाय्य तसेच कौशल्य विकास प्रशिक्षण.',
      en: 'Micro-enterprise & credit support for SHGs and skill training for self-reliance.',
    },
    requiredDocuments: ['Aadhaar Card', 'SHG Registration', 'Bank Passbook'],
    isActive: true,
    order: 8,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'आंगणवाडी सेवा योजना (ICDS)', en: 'Anganwadi Services Scheme (ICDS)' },
    shortDescription: {
      mr: 'लहान मुलं व गर्भवती महिलांसाठी पोषण, आरोग्य, लसीकरण व पूर्वप्राथमिक शिक्षण.',
      en: 'Provides supplementary nutrition, immunization, health check-ups, and preschool education.',
    },
    category: 'women_child',
    sponsor: 'central',
    eligibility: { mr: '०-६ वयोगटातील मुले व गर्भवती माता', en: 'Children 0-6 years & expectant mothers' },
    benefits: {
      mr: 'गावातील ३ अंगणवाडी केंद्रांमार्फत पूरक पोषण आहार व नियमित लसीकरण.',
      en: 'Delivered via 3 Anganwadi centers in Rengepar/D. with supplementary nutrition & immunization.',
    },
    requiredDocuments: ['Mother-Child Card', 'Aadhaar Card'],
    isActive: true,
    order: 9,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'बेटी बचाओ बेटी पढाओ योजना', en: 'Beti Bachao Beti Padhao Yojana (BBBP)' },
    shortDescription: {
      mr: 'मुलींच्या सुरक्षितता, शिक्षण आणि लिंग समतेस प्रोत्साहन देणारी राष्ट्रीय योजना.',
      en: 'A national campaign promoting the survival, protection, education, and empowerment of the girl child.',
    },
    category: 'women_child',
    sponsor: 'central',
    eligibility: { mr: 'बालिका व शालेय विद्यार्थिनी', en: 'Girl child & female students' },
    benefits: {
      mr: 'मुलींच्या शिक्षणासाठी जनजागृती, प्रोत्साहन व सुरक्षित सामाजिक वातावरण.',
      en: "Awareness & encouragement for girls' schooling and equal opportunities.",
    },
    requiredDocuments: ['Birth Certificate', 'Aadhaar Card'],
    isActive: true,
    order: 10,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'मिड डे मील योजना (PM POSHAN)', en: 'Mid-Day Meal Scheme (PM POSHAN)' },
    shortDescription: {
      mr: 'शाळेतील विद्यार्थ्यांना पौष्टिक आहार देऊन पोषण, उपस्थिती आणि शिक्षण सुधारणे.',
      en: 'Provides nutritious cooked meals to school children to improve nutrition, attendance, and learning.',
    },
    category: 'education',
    sponsor: 'central',
    eligibility: { mr: 'जिल्हा परिषद शाळेतील विद्यार्थी', en: 'Students enrolled in ZP School' },
    benefits: {
      mr: 'जिल्हा परिषद शाळेतील विद्यार्थ्यांना दररोज पौष्टिक मध्यान्ह भोजन.',
      en: 'Nutritious daily meals for ZP school students improving retention and attendance.',
    },
    requiredDocuments: ['School Enrollment'],
    isActive: true,
    order: 11,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'विद्यार्थी प्रोत्साहन योजना', en: 'Student Incentive & Scholarship Scheme' },
    shortDescription: {
      mr: 'विद्यार्थ्यांच्या शैक्षणिक कामगिरीला प्रोत्साहन देण्यासाठी आर्थिक सहाय्य व सन्मान.',
      en: 'Provides financial encouragement, scholarships, and recognition to motivate academic excellence.',
    },
    category: 'education',
    sponsor: 'state',
    eligibility: { mr: 'गुणवंत शालेय व महाविद्यालयीन विद्यार्थी', en: 'Meritorious students' },
    benefits: {
      mr: 'गुणवंत विद्यार्थ्यांचा सन्मान, आर्थिक मदत व उच्च शिक्षणासाठी शिष्यवृत्ती मार्गदर्शन.',
      en: 'Recognition & support for meritorious students and guidance for higher education scholarships.',
    },
    requiredDocuments: ['School Bonafide', 'Marksheet', 'Aadhaar Card'],
    isActive: true,
    order: 12,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'संजय गांधी निराधार अनुदान योजना', en: 'Sanjay Gandhi Niradhar Anudan Yojana' },
    shortDescription: {
      mr: 'वयस्क, आर्थिकदृष्ट्या दुर्बल आणि निराधार व्यक्तींना मासिक आर्थिक मदत व आधार.',
      en: 'Provides monthly financial assistance and social protection to elderly, destitute, and vulnerable citizens.',
    },
    category: 'social_welfare',
    sponsor: 'state',
    eligibility: { mr: 'निराधार, दिव्यांग व ज्येष्ठ नागरिक', en: 'Destitute, disabled & senior citizens' },
    benefits: {
      mr: 'पात्र नागरिकांना मासिक निवृत्तीवेतन व ग्रामपंचायत स्तरावर अर्ज मार्गदर्शन.',
      en: 'Monthly pension support for eligible citizens with application assistance at the GP office.',
    },
    requiredDocuments: ['Aadhaar Card', 'Age/Income Certificate', 'Bank Passbook'],
    isActive: true,
    order: 13,
  },
];

export const RENGEPAR_SERVICES: ServiceData[] = [
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'जन्म-मृत्यू प्रमाणपत्र', en: 'Birth & Death Certificate' },
    description: {
      mr: 'जन्म आणि मृत्यू प्रमाणपत्रांसाठी ऑनलाइन अर्ज आणि सत्यापन सेवा.',
      en: 'Online application, registration, and verification for Birth and Death certificates.',
    },
    category: 'certificates',
    processingTime: '3 Days',
    fees: '₹20',
    requiredDocuments: [
      'Hospital / medical discharge record',
      'Aadhaar Card of parents / applicant',
      'Residence proof / Ration card',
    ],
    onlineApplyLink: 'https://aaplesarkar.mahaonline.gov.in/',
    order: 1,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'गृहनिर्माण योजना', en: 'Housing Schemes' },
    description: {
      mr: 'प्रधानमंत्री आवास योजना आणि इतर गृहनिर्माण योजनांसाठी अर्ज व पडताळणी सहाय्य.',
      en: 'Applications and verification support for PM Awas Yojana and rural housing schemes.',
    },
    category: 'social',
    processingTime: '7 Days',
    fees: 'Free',
    requiredDocuments: [
      'Aadhaar Card & bank passbook copy',
      'Land / property record (8-A / 7/12)',
      'Income certificate & Ration card',
    ],
    order: 2,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'आरोग्य सेवा', en: 'Health Services' },
    description: {
      mr: 'प्राथमिक आरोग्य केंद्र समन्वय, लसीकरण आणि आरोग्य तपासणी सुविधा.',
      en: 'Primary health center coordination, vaccination camps, and health checkup facilities.',
    },
    category: 'social',
    processingTime: 'Same Day',
    fees: 'Free',
    requiredDocuments: ['Immunization / Mother-Child card', 'Ayushman Bharat / Ration card details'],
    order: 3,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'पाणी पुरवठा', en: 'Water Supply' },
    description: {
      mr: 'स्वच्छ पिण्याच्या पाण्याची व्यवस्था, सार्वजनिक बोअरवेल देखभाल आणि पाणी सेवा.',
      en: 'Clean drinking water arrangements, public borewell maintenance, and water services.',
    },
    category: 'water_sanitation',
    processingTime: '5 Days',
    fees: 'As per GP resolution',
    requiredDocuments: ['Gram Panchayat form & house tax receipt', 'Identity & address proof'],
    order: 4,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'वीज कनेक्शन', en: 'Electricity Connection' },
    description: {
      mr: 'नवीन वीज कनेक्शनसाठी ना-हरकत प्रमाणपत्र (NOC) आणि वीज संबंधी तक्रारींचे निराकरण.',
      en: 'NOC for new electricity connection and resolution of street-light / power complaints.',
    },
    category: 'noc',
    processingTime: '3 Days',
    fees: '₹50',
    requiredDocuments: ['Gram Panchayat NOC form', 'Ownership document & Aadhaar Card'],
    order: 5,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'शिक्षण सहाय्य', en: 'Education Support' },
    description: {
      mr: 'शिष्यवृत्ती, मिड-डे मील आणि अंगणवाडी / जि.प. शाळा शैक्षणिक सुविधांची माहिती.',
      en: 'Information on scholarships, Mid-Day Meal, Anganwadi, and ZP school facilities.',
    },
    category: 'certificates',
    processingTime: '3 Days',
    fees: 'Free',
    requiredDocuments: [
      'School bonafide certificate / marksheet',
      'Income & caste certificate (if applicable)',
    ],
    order: 6,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'सामाजिक सुरक्षा', en: 'Social Security' },
    description: {
      mr: 'वृद्धावस्था पेन्शन, अपंगत्व पेन्शन आणि संजय गांधी निराधार कल्याणकारी योजना.',
      en: 'Old-age pension, disability pension, and Sanjay Gandhi Niradhar welfare schemes.',
    },
    category: 'social',
    processingTime: '7 Days',
    fees: 'Free',
    requiredDocuments: [
      'Age / disability certificate & Aadhaar',
      'Income proof & bank account details',
    ],
    order: 7,
    isActive: true,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'कर व परवाने', en: 'Taxes & Licenses' },
    description: {
      mr: 'मालमत्ता कर आकारणी (नमुना ८ अ), व्यावसायिक परवाना आणि कर भरणा सेवा.',
      en: 'Property tax assessment & payment, business licenses, and administrative certificates.',
    },
    category: 'revenue',
    processingTime: '2 Days',
    fees: '₹25',
    requiredDocuments: [
      'Form 8 property extract / previous tax receipt',
      'Applicant identity proof',
    ],
    order: 8,
    isActive: true,
  },
];

export const RENGEPAR_GALLERY: GalleryItemData[] = [
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'निसर्गरम्य रेंगेपार/द. परिसर', en: 'Scenic Rengepar/D. Village Landscape' },
    category: 'general',
    imageUrl: 'https://gprengepar.netlify.app/images/hero-village.svg',
    date: '2026-03-01',
    order: 1,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'ग्रामपंचायत कार्यालय व प्रशासन', en: 'Gram Panchayat Office & Campus' },
    category: 'development',
    imageUrl: 'https://gprengepar.netlify.app/images/gallery-panchayat.svg',
    date: '2026-03-01',
    order: 2,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'समृद्ध शेती व पीक लागवड', en: 'Paddy & Sugarcane Cultivation' },
    category: 'development',
    imageUrl: 'https://gprengepar.netlify.app/images/gallery-agriculture.svg',
    date: '2026-03-01',
    order: 3,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'जिल्हा परिषद शाळा व अंगणवाडी', en: 'Zilla Parishad School & Anganwadi' },
    category: 'events',
    imageUrl: 'https://gprengepar.netlify.app/images/gallery-school.svg',
    date: '2026-03-01',
    order: 4,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'जलसंधारण व जलयुक्त शिवार', en: 'Water Conservation & Irrigation' },
    category: 'development',
    imageUrl: 'https://gprengepar.netlify.app/images/gallery-water.svg',
    date: '2026-03-01',
    order: 5,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    title: { mr: 'स्वच्छ गाव – हरित गाव मोहीम', en: 'Clean & Green Village Initiative' },
    category: 'swachhata',
    imageUrl: 'https://gprengepar.netlify.app/images/gallery-cleanvillage.svg',
    date: '2026-03-01',
    order: 6,
  },
];

export const RENGEPAR_FACILITIES: FacilityData[] = [
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: {
      mr: 'जिल्हा परिषद शाळा व अंगणवाडी केंद्रे',
      en: 'Zilla Parishad School & Anganwadi Centers',
    },
    category: 'education',
    description: {
      mr: '१ जिल्हा परिषद शाळा आणि ३ शासकीय अंगणवाडी केंद्रे (शिक्षण, लसीकरण व पूरक पोषण आहार).',
      en: '1 Zilla Parishad School and 3 Anganwadi Centers providing education, immunization, and nutrition.',
    },
    count: 4,
    location: 'Rengepar/D., Tal. Sadak/Arjuni',
    photoUrl: 'https://gprengepar.netlify.app/images/gallery-school.svg',
    order: 1,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: {
      mr: 'सार्वजनिक बोअरवेल व आड (पिण्याचे पाणी)',
      en: 'Public Borewells & Public Well (Drinking Water)',
    },
    category: 'water',
    description: {
      mr: 'गावात ६ सार्वजनिक बोअरवेल व १ सार्वजनिक आड उपलब्ध (सध्या नळ पाणीपुरवठा योजना नाही).',
      en: '6 Public Borewells and 1 Public Well (Aad) serving the village (no piped tap water scheme currently).',
    },
    count: 7,
    location: 'Rengepar/D.',
    photoUrl: 'https://gprengepar.netlify.app/images/gallery-water.svg',
    order: 2,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: { mr: 'गाव पथदिवे (लाईट पोल)', en: 'Village Street Light Poles' },
    category: 'energy',
    description: {
      mr: 'गावातील सर्व रस्ते व परिसरात ११० पथदिव्यांचे खांब बसविण्यात आले आहेत.',
      en: '110 street light poles installed across village roads and wards.',
    },
    count: 110,
    location: 'All Wards, Rengepar/D.',
    order: 3,
  },
  {
    siteCode: RENGEPAR_SITE_CODE,
    name: {
      mr: 'सरकारी कार्यालये व महिला बचत गट',
      en: 'Village Offices & Women Self-Help Groups',
    },
    category: 'community',
    description: {
      mr: '१ पोस्ट ऑफिस, १ तलाठी ऑफिस, ६ महिला बचत गट व ६ प्रधानमंत्री घरकुल लाभार्थी.',
      en: '1 Post Office, 1 Talathi Office, 6 Women Self-Help Groups, and 6 PMAY Gharkul beneficiaries.',
    },
    count: 8,
    location: 'Rengepar/D.',
    photoUrl: 'https://gprengepar.netlify.app/images/gallery-panchayat.svg',
    order: 4,
  },
];
