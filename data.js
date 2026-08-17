/* ==========================================================================
   AUTO STUDIO — طبقة البيانات
   يحاكي قاعدة بيانات بسيطة عبر localStorage حتى تعمل لوحة التحكم
   بدون أي خادم خلفي (HTML/CSS/JS فقط)
   ========================================================================== */

const LS_KEYS = {
  cars: 'as_cars_v1',
  cart: 'as_cart_v1',
  orders: 'as_orders_v1',
  admin: 'as_admin_session_v1',
};

const ADMIN_CREDENTIALS = { user: 'admin', pass: 'admin123' };

/* ---------------- رسومات السيارات (تخطيط هندسي) ---------------- */
function carSVG(type, color){
  color = color || '#FF6A1F';
  const shapes = {
    'سيدان': `
      <path d="M18 92 C18 78 30 70 46 68 L70 44 C78 36 90 32 104 32 L188 32 C204 32 216 38 224 48 L246 68 C266 70 280 78 282 92" fill="none" stroke="${color}" stroke-width="3"/>
      <path d="M78 68 L98 44 L182 44 L206 68 Z" fill="none" stroke="${color}" stroke-width="2.5" opacity=".7"/>
      <line x1="140" y1="44" x2="140" y2="68" stroke="${color}" stroke-width="2" opacity=".6"/>
      <line x1="18" y1="92" x2="282" y2="92" stroke="${color}" stroke-width="3"/>
      <circle cx="80" cy="96" r="22" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="80" cy="96" r="8" fill="none" stroke="${color}" stroke-width="2"/>
      <circle cx="220" cy="96" r="22" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="220" cy="96" r="8" fill="none" stroke="${color}" stroke-width="2"/>
      <line x1="36" y1="80" x2="50" y2="80" stroke="${color}" stroke-width="2"/>
      <line x1="250" y1="80" x2="264" y2="80" stroke="${color}" stroke-width="2"/>`,
    'SUV': `
      <path d="M14 94 C14 76 24 66 40 64 L58 40 C64 33 74 28 88 28 L210 28 C222 28 232 33 238 42 L254 64 C272 66 286 76 286 94" fill="none" stroke="${color}" stroke-width="3"/>
      <path d="M68 64 L82 40 L172 40 L192 64 Z" fill="none" stroke="${color}" stroke-width="2.5" opacity=".7"/>
      <path d="M198 64 L216 42 L236 42 L252 64 Z" fill="none" stroke="${color}" stroke-width="2.5" opacity=".7"/>
      <line x1="14" y1="94" x2="286" y2="94" stroke="${color}" stroke-width="3"/>
      <circle cx="78" cy="98" r="24" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="78" cy="98" r="9" fill="none" stroke="${color}" stroke-width="2"/>
      <circle cx="222" cy="98" r="24" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="222" cy="98" r="9" fill="none" stroke="${color}" stroke-width="2"/>
      <line x1="30" y1="78" x2="44" y2="78" stroke="${color}" stroke-width="2"/>`,
    'هاتشباك': `
      <path d="M24 90 C24 76 34 68 48 66 L66 42 C72 35 82 30 94 30 L172 30 C186 30 196 38 200 50 L212 66 C252 66 268 76 268 90" fill="none" stroke="${color}" stroke-width="3"/>
      <path d="M76 66 L90 42 L166 42 L182 66 Z" fill="none" stroke="${color}" stroke-width="2.5" opacity=".7"/>
      <line x1="24" y1="90" x2="268" y2="90" stroke="${color}" stroke-width="3"/>
      <circle cx="76" cy="94" r="21" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="76" cy="94" r="7" fill="none" stroke="${color}" stroke-width="2"/>
      <circle cx="206" cy="94" r="21" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="206" cy="94" r="7" fill="none" stroke="${color}" stroke-width="2"/>`,
    'رياضية': `
      <path d="M10 92 C10 82 20 74 34 72 L64 46 C74 34 92 26 116 26 L200 26 C224 28 238 40 244 54 L262 72 C280 74 290 82 290 92" fill="none" stroke="${color}" stroke-width="3"/>
      <path d="M92 72 L120 38 L196 38 L228 72 Z" fill="none" stroke="${color}" stroke-width="2.5" opacity=".7"/>
      <line x1="10" y1="92" x2="290" y2="92" stroke="${color}" stroke-width="3"/>
      <circle cx="72" cy="96" r="23" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="72" cy="96" r="7" fill="none" stroke="${color}" stroke-width="2"/>
      <circle cx="230" cy="96" r="23" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="230" cy="96" r="7" fill="none" stroke="${color}" stroke-width="2"/>
      <line x1="20" y1="86" x2="270" y2="86" stroke="${color}" stroke-width="1.5" opacity=".5"/>`,
    'بيك أب': `
      <path d="M12 92 L12 62 C12 54 18 48 28 48 L96 48 L120 30 C126 26 134 24 142 24 L178 24 C188 24 194 30 194 40 L194 62 L268 62 C280 62 288 70 288 82 L288 92" fill="none" stroke="${color}" stroke-width="3"/>
      <path d="M126 48 L142 32 L176 32 L176 48 Z" fill="none" stroke="${color}" stroke-width="2.5" opacity=".7"/>
      <line x1="200" y1="62" x2="200" y2="92" stroke="${color}" stroke-width="2" opacity=".6"/>
      <line x1="12" y1="92" x2="288" y2="92" stroke="${color}" stroke-width="3"/>
      <circle cx="72" cy="96" r="22" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="72" cy="96" r="8" fill="none" stroke="${color}" stroke-width="2"/>
      <circle cx="234" cy="96" r="22" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="234" cy="96" r="8" fill="none" stroke="${color}" stroke-width="2"/>`,
  };
  const body = shapes[type] || shapes['سيدان'];
  return `<svg viewBox="0 0 300 130" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

/* ---------------- بيانات السيارات الافتراضية ---------------- */
const DEFAULT_CARS = [
  { id:'c01', brand:'مرسيدس', name:'مرسيدس C 200', type:'سيدان', price:2450000, year:2024, engine:'2.0 لتر تيربو', power:204, topSpeed:246, transmission:'أوتوماتيك 9 سرعات', fuel:'بنزين', seats:5, color:'#C9CDD4', stock:'in', desc:'سيدان تنفيذية تجمع بين الفخامة الألمانية والتقنية الحديثة، بمقصورة هادئة ومقاعد جلد طبيعي وأداء متزن على الطرق السريعة والمدينة.', features:['نظام MBUX بالذكاء الاصطناعي','مقاعد مكيفة كهربائية','كاميرا 360 درجة','مساعد الحفاظ على المسار','فتحة سقف بانورامية'] },
  { id:'c02', brand:'مرسيدس', name:'مرسيدس E 350', type:'سيدان', price:3650000, year:2024, engine:'2.0 لتر تيربو هجين', power:255, topSpeed:250, transmission:'أوتوماتيك 9 سرعات', fuel:'بنزين هجين', seats:5, color:'#C9CDD4', stock:'in', desc:'الفئة التنفيذية الأشهر عالميًا، توازن مثالي بين الراحة الفاخرة والتكنولوجيا المتطورة وثبات القيادة في جميع الظروف.', features:['شاشة MBUX Hyperscreen','نظام صوت Burmester','تعليق هوائي تكيفي','إضاءة أمبيانت 64 لون','مقاعد تدليك'] },
  { id:'c03', brand:'مرسيدس', name:'مرسيدس GLE 450', type:'SUV', price:5200000, year:2024, engine:'3.0 لتر 6 سلندر', power:375, topSpeed:250, transmission:'أوتوماتيك 9 سرعات', fuel:'بنزين', seats:7, color:'#3A3F47', stock:'low', desc:'SUV فاخرة بسبع مقاعد، قوة دفع رباعي كاملة وتصميم جريء يناسب العائلات الباحثة عن الفخامة والقدرة الطرقية معًا.', features:['دفع رباعي 4MATIC','7 مقاعد قابلة للطي','نظام تعليق E-Active Body Control','شاشات خلفية للترفيه','مساعد ركن ذاتي'] },
  { id:'c04', brand:'مرسيدس', name:'مرسيدس A 200', type:'هاتشباك', price:1850000, year:2023, engine:'1.3 لتر تيربو', power:163, topSpeed:225, transmission:'أوتوماتيك 7 سرعات', fuel:'بنزين', seats:5, color:'#FF6A1F', stock:'in', desc:'هاتشباك رياضية مدمجة تفتح باب عالم مرسيدس للفئة الشبابية، بتصميم ديناميكي واستهلاك وقود اقتصادي.', features:['واجهة MBUX تفاعلية','حساسات ركن أمامية وخلفية','مصابيح LED كاملة','وضع القيادة الرياضي'] },
  { id:'c05', brand:'مرسيدس', name:'مرسيدس AMG GT 63', type:'رياضية', price:8900000, year:2024, engine:'4.0 لتر V8 بايتيربو', power:585, topSpeed:315, transmission:'أوتوماتيك 9 سرعات', fuel:'بنزين', seats:4, color:'#FF6A1F', stock:'low', desc:'سيارة أداء خارقة بأربعة مقاعد، تصميم انسيابي ومحرك V8 يهدر بقوة توحي بروح سباقات AMG الأصيلة.', features:['محرك AMG V8 بايتيربو','دفع رباعي 4MATIC+','تعليق رياضي نشط','مخارج عادم قابلة للتحكم','فرامل كربون سيراميك'] },

  { id:'c06', brand:'تويوتا', name:'تويوتا كورولا', type:'سيدان', price:980000, year:2024, engine:'1.6 لتر', power:122, topSpeed:190, transmission:'أوتوماتيك CVT', fuel:'بنزين', seats:5, color:'#C9CDD4', stock:'in', desc:'الأكثر مبيعًا عالميًا، موثوقية يابانية أصيلة واقتصاد استهلاك مميز يناسب الاستخدام اليومي والعائلي.', features:['نظام Toyota Safety Sense','شاشة لمس 9 بوصة','كاميرا خلفية','تحكم مثبت السرعة التكيفي'] },
  { id:'c07', brand:'تويوتا', name:'تويوتا كامري', type:'سيدان', price:1650000, year:2024, engine:'2.5 لتر', power:203, topSpeed:210, transmission:'أوتوماتيك 8 سرعات', fuel:'بنزين', seats:5, color:'#22262C', stock:'in', desc:'سيدان متوسطة بمقصورة واسعة وتصميم خارجي جريء، تجمع بين الراحة العائلية والأداء الرياضي الهادئ.', features:['مقاعد جلد مكيفة','شاشة عرض أمامية Head-Up','نظام ملاحة ذكي','فتحة سقف كهربائية'] },
  { id:'c08', brand:'تويوتا', name:'تويوتا لاند كروزر', type:'SUV', price:4450000, year:2024, engine:'3.5 لتر تيربو V6', power:409, topSpeed:210, transmission:'أوتوماتيك 10 سرعات', fuel:'بنزين', seats:7, color:'#565C66', stock:'in', desc:'أسطورة الطرق الوعرة، صلابة ميكانيكية استثنائية وقدرة تحمل تجعلها الخيار الأول لعشاق المغامرة والعائلات الكبيرة.', features:['نظام دفع رباعي متعدد الأوضاع','تعليق KDSS','7 مقاعد فاخرة','نظام مثبت النزول للمنحدرات'] },
  { id:'c09', brand:'تويوتا', name:'تويوتا راف 4', type:'SUV', price:2150000, year:2024, engine:'2.5 لتر هجين', power:218, topSpeed:180, transmission:'أوتوماتيك CVT', fuel:'بنزين هجين', seats:5, color:'#FF6A1F', stock:'in', desc:'SUV عائلية مدمجة باقتصاد وقود هجين ممتاز ومساحة تخزين واسعة، مثالية لرحلات المدينة والطرق الطويلة.', features:['نظام هجين موفر للوقود','دفع رباعي كهربائي ذكي','شاشة 10.5 بوصة','مساعد ركن السيارة'] },
  { id:'c10', brand:'تويوتا', name:'تويوتا هايلوكس', type:'بيك أب', price:1980000, year:2024, engine:'2.8 لتر ديزل تيربو', power:204, topSpeed:175, transmission:'أوتوماتيك 6 سرعات', fuel:'ديزل', seats:5, color:'#8B919C', stock:'low', desc:'بيك أب متين معروف بقدرته على تحمل أقسى الظروف، خيار موثوق للعمل والمغامرات خارج الطريق.', features:['علبة تروس مدى منخفض','حماية سفلية معززة','صندوق تحميل بحمولة كبيرة','نظام تحكم بالثبات على المنحدر'] },
  { id:'c11', brand:'تويوتا', name:'تويوتا يارس', type:'هاتشباك', price:720000, year:2023, engine:'1.5 لتر', power:107, topSpeed:175, transmission:'أوتوماتيك CVT', fuel:'بنزين', seats:5, color:'#2ED8A7', stock:'in', desc:'هاتشباك مدمجة اقتصادية مثالية لقيادة المدينة، سهلة المناورة وموفرة في استهلاك الوقود والصيانة.', features:['نظام صوت باللمس','حساسات ركن خلفية','تحكم مثبت السرعة','مصابيح LED نهارية'] },

  { id:'c12', brand:'بي إم دبليو', name:'BMW الفئة 3 320i', type:'سيدان', price:2650000, year:2024, engine:'2.0 لتر تيربو', power:184, topSpeed:235, transmission:'أوتوماتيك 8 سرعات', fuel:'بنزين', seats:5, color:'#C9CDD4', stock:'in', desc:'المعيار الرياضي في فئتها، توازن قيادة مثالي بين المحور الأمامي والخلفي وإحساس قيادة نقي يميز BMW.', features:['نظام iDrive 8','تعليق رياضي متكيف','دفع خلفي كلاسيكي','شاشة رقمية بانورامية'] },
  { id:'c13', brand:'بي إم دبليو', name:'BMW X5', type:'SUV', price:5450000, year:2024, engine:'3.0 لتر تيربو 6 سلندر', power:340, topSpeed:243, transmission:'أوتوماتيك 8 سرعات', fuel:'بنزين', seats:7, color:'#22262C', stock:'in', desc:'SUV فاخرة بحضور قوي وأداء رياضي استثنائي لفئتها، مع مقصورة تقنية غنية بالمواد الفاخرة.', features:['دفع رباعي xDrive','تعليق هوائي ذاتي التكيف','نظام صوت Harman Kardon','فتحة سقف بانورامية كبيرة'] },
  { id:'c14', brand:'بي إم دبليو', name:'BMW M4 Competition', type:'رياضية', price:7200000, year:2024, engine:'3.0 لتر تيربو 6 سلندر', power:510, topSpeed:290, transmission:'أوتوماتيك 8 سرعات', fuel:'بنزين', seats:4, color:'#FF6A1F', stock:'low', desc:'كوبيه أداء نقية من قسم M الرياضي، تسارع مذهل وثبات انحناء يضع الأدرينالين في كل منعطف.', features:['محرك M TwinPower Turbo','دفع خلفي رياضي','فرامل M كربون سيراميك اختيارية','مقاعد دلو رياضية'] },

  { id:'c15', brand:'كيا', name:'كيا سيراتو', type:'سيدان', price:920000, year:2024, engine:'2.0 لتر', power:151, topSpeed:200, transmission:'أوتوماتيك 6 سرعات', fuel:'بنزين', seats:5, color:'#8B919C', stock:'in', desc:'سيدان كورية أنيقة بتصميم عصري جريء وتجهيزات تقنية غنية بسعر تنافسي مقارنة بفئتها.', features:['شاشة لمس 8 بوصة','مثبت سرعة ذكي','حساسات ركن أمامية وخلفية','فتحة سقف كهربائية'] },
  { id:'c16', brand:'كيا', name:'كيا سبورتاج', type:'SUV', price:1750000, year:2024, engine:'1.6 لتر تيربو', power:180, topSpeed:195, transmission:'أوتوماتيك 7 سرعات مزدوجة القابض', fuel:'بنزين', seats:5, color:'#2ED8A7', stock:'in', desc:'SUV مدمجة بتصميم جريء غير تقليدي ومساحة داخلية ذكية، من أفضل الخيارات العائلية في فئتها.', features:['لوحة قيادة رقمية مزدوجة','نظام تكييف مناطق متعددة','مساعد تجنب التصادم الأمامي','شاحن هاتف لاسلكي'] },

  { id:'c17', brand:'هيونداي', name:'هيونداي النترا', type:'سيدان', price:890000, year:2024, engine:'2.0 لتر', power:149, topSpeed:195, transmission:'أوتوماتيك CVT', fuel:'بنزين', seats:5, color:'#C9CDD4', stock:'in', desc:'سيدان اقتصادية بتصميم مستقبلي وتقنيات أمان متقدمة نادرة في فئتها السعرية.', features:['شاشة رقمية كاملة','مساعد الحفاظ على المسار','كاميرا خلفية بخطوط إرشادية','دخول بدون مفتاح'] },
  { id:'c18', brand:'هيونداي', name:'هيونداي توسان', type:'SUV', price:1680000, year:2024, engine:'1.6 لتر تيربو هجين', power:230, topSpeed:190, transmission:'أوتوماتيك 6 سرعات', fuel:'بنزين هجين', seats:5, color:'#3A3F47', stock:'low', desc:'SUV عائلية بتصميم خارجي جريء وإضاءة بارامترية مميزة، مع كفاءة هجينة توفر استهلاك الوقود.', features:['نظام هجين اقتصادي','مقصورة رقمية بالكامل','نظام صوت Bose','فتحة سقف بانورامية'] },

  { id:'c19', brand:'نيسان', name:'نيسان صني', type:'سيدان', price:680000, year:2023, engine:'1.5 لتر', power:109, topSpeed:175, transmission:'أوتوماتيك CVT', fuel:'بنزين', seats:5, color:'#8B919C', stock:'in', desc:'سيدان اقتصادية موثوقة، خيار شائع للاستخدام اليومي بتكلفة صيانة منخفضة وراحة جيدة.', features:['نظام تكييف أوتوماتيك','بلوتوث ومدخل USB','حساس ركن خلفي','مقاعد قماش مريحة'] },
  { id:'c20', brand:'نيسان', name:'نيسان باترول', type:'SUV', price:4850000, year:2024, engine:'5.6 لتر V8', power:400, topSpeed:210, transmission:'أوتوماتيك 7 سرعات', fuel:'بنزين', seats:8, color:'#22262C', stock:'in', desc:'عملاق الطرق الوعرة بمحرك V8 قوي ومقصورة فاخرة تتسع لثماني ركاب، رمز القوة والفخامة معًا.', features:['محرك V8 بقوة هائلة','نظام تحكم بالطفو على الرمال','مقاعد جلد فاخرة 8 مقاعد','نظام ترفيه خلفي مزدوج الشاشة'] },
];

/* ---------------- تهيئة التخزين المحلي ---------------- */
function initStorage(){
  if(!localStorage.getItem(LS_KEYS.cars)){
    localStorage.setItem(LS_KEYS.cars, JSON.stringify(DEFAULT_CARS));
  }
  if(!localStorage.getItem(LS_KEYS.cart)){
    localStorage.setItem(LS_KEYS.cart, JSON.stringify([]));
  }
  if(!localStorage.getItem(LS_KEYS.orders)){
    localStorage.setItem(LS_KEYS.orders, JSON.stringify([]));
  }
}
initStorage();

function getCars(){ return JSON.parse(localStorage.getItem(LS_KEYS.cars) || '[]'); }
function saveCars(cars){ localStorage.setItem(LS_KEYS.cars, JSON.stringify(cars)); }
function getCarById(id){ return getCars().find(c => c.id === id); }

function getCart(){ return JSON.parse(localStorage.getItem(LS_KEYS.cart) || '[]'); }
function saveCart(cart){ localStorage.setItem(LS_KEYS.cart, JSON.stringify(cart)); }
function cartCount(){ return getCart().reduce((s,i) => s + i.qty, 0); }

function getOrders(){ return JSON.parse(localStorage.getItem(LS_KEYS.orders) || '[]'); }
function saveOrders(orders){ localStorage.setItem(LS_KEYS.orders, JSON.stringify(orders)); }

function formatPrice(n){
  return new Intl.NumberFormat('ar-EG').format(n) + ' جنيه';
}

function stockLabel(s){
  return { in:'متوفرة', low:'كمية محدودة', out:'غير متوفرة' }[s] || 'متوفرة';
}

function genId(prefix){
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
}
