import type { Channel, FoodItem, FoodType, FoodVendor, HeatLevel, MealPeriod } from "../domain/food";

const updatedAt = "2026-12-16";
const source = "学生整理平台菜单";
const sourceTitle = "综合楼、家属区（高德POI核验更新）和部分食堂整理菜单";

const rawRows = `
益禾堂(西电南校校内店),新综合楼X-1-13-3号,09:00-21:00,双平台,益禾烤奶；杨枝甘露；西瓜汁；薄荷奶绿
茗花有煮(西安电子科技大学店),新综合楼X-1-31号,10:00-22:40,双平台,杨枝甘露；伯牙绝弦；桂馥兰香；青青糯山
古茗(西电长安校区店),西综合楼X-1-10,10:00-22:00,双平台,生椰拿铁；美式咖啡；超A芝士葡萄；杨枝甘露椰奶；布丁芋泥奶茶
麦当劳(西电店),新综合楼一层,07:00-23:00,双平台,巨无霸；麦辣鸡腿堡；板烧鸡腿堡；麦乐鸡
1点点(西电南校区店),新综合楼一层,10:00-22:00,双平台,波霸奶茶；四季奶青；冰淇淋红茶；阿华田
波乐堡·爆汁牛肉汉堡(西电南校区店),新综合楼XX-1-3002,10:00-21:30,双平台,黑椒牛堡；安格斯凤梨堡；销魂藤椒鸡肉意面；番茄肉酱鸡肉意面；蛋挞
茶话弄(西电南校区店),新综合楼X-1-14-2,09:30-22:30,双平台,桂花引；梅占摇红；长安荔枝；南山烟雨；葡玉问墨
塔斯汀中国汉堡(西电店),西综合楼海棠二路252号,09:30-23:00,双平台,香辣鸡腿中国汉堡；藤椒鸡腿中国汉堡；辣子鸡；粗薯酥肉
熊麻婆现炒浇头面·饭(西电店),新综合楼XD-3012号,10:00-22:00,双平台,现炒浇头面；现炒浇头饭；红豆酒酿
茶百道(西电南校区店),西综合楼海棠二路252号,10:00-22:00,双平台,豆乳玉麒麟；黑玉麒麟奶茶；杨枝甘露；茉莉奶绿
花宝街石锅鸡公煲(西电店),西综合楼SYZHL-12036号,10:00-22:00,双平台,石锅鸡公煲；麻辣鸡公煲；石锅排骨煲
毛月湘菜(西电店),西综合楼二楼,10:00-21:00,双平台,辣椒炒肉；小炒黄牛肉；剁椒鱼头；外婆菜炒蛋
暮村厨房云贵川山野小炒(西电南区店),西综合楼二楼,11:00-21:00,双平台,云贵川小炒牛肉；酸汤肥牛；干锅包菜；菌菇炒肉
兵立王(西电店),西综合楼海棠路250号,10:00-21:00,双平台,杨枝甘露；麻薯奶茶；鲜果茶
明洞街韩国炸鸡(西电南校区店),西综合楼1层XB3012号,10:00-22:00,双平台,甜辣韩国炸鸡；蜂蜜芥末炸鸡；蒜香酱油炸鸡
一品鸡王火锅鸡(西电南校区店),西综合楼西街二楼金芙蓉X-2-24,11:00-22:00,双平台,招牌火锅鸡；麻辣火锅鸡
天府曹氏鸭脖,西综合楼XD-3012-1,09:00-22:15,双平台,曹氏鸭脖；热卤冒菜；卤鸭翅；卤藕片
奔跑吧擀面皮(西电店),西综合楼一层,08:00-23:00,双平台,招牌擀面皮；麻酱擀面皮；腊汁肉夹馍
超筷乐·手工现烤披萨,西综合楼海棠二路附近,10:30-21:30,双平台,奥尔良烤鸡披萨；培根烤肠披萨；榴莲披萨
美滋滋披萨(西电店),西综合楼商业街芙蓉,10:00-21:30,双平台,经典牛肉披萨；新奥尔良烤鸡披萨；芝士榴莲披萨
KPRO肯律轻食(西电南校店),新综合楼一层,10:00-21:00,双平台,能量轻食碗；烤鸡胸肉沙拉；黑椒牛肉帕尼尼
幸运咖(西电店),新综合楼一层,08:00-20:00,双平台,幸运冰美式；椰椰拿铁；焦糖玛奇朵；抹茶拿铁
小码头川菜馆,西综合楼二层X-2-78,09:00-22:30,双平台,毛血旺；水煮肉片；鱼香肉丝；回锅肉
小陀螺旋转小火锅,西综合楼一层,10:00-21:00,双平台,番茄锅底旋转小火锅；麻辣锅底旋转小火锅
百香林西点(西电南校区店),西综合楼海棠路附近,08:00-21:30,双平台,肉松小贝；红豆吐司；奶油泡芙；全麦面包
三匠良卤(西电店),新综合楼X-1-14-1号,11:00-21:00,双平台,招牌卤鸭货；现捞卤味拼盘；卤猪蹄
食光若客广式煲仔饭(西电店),西综合楼海棠路252号,09:00-21:00,双平台,广式腊味煲仔饭；豉汁排骨煲仔饭；香菇滑鸡煲仔饭
西电小厨美味餐厅,西综合楼二楼,09:00-21:00,双平台,家常小炒；干锅花菜；小炒肉；番茄鸡蛋盖饭
小东北菜馆(美食坊店),西综合楼美食坊,10:30-21:00,双平台,锅包肉；地三鲜；东北杀猪菜；酸菜白肉
粤萃轩(广东菜·西电店),西综合楼内,10:30-21:00,双平台,广式烧鸭饭；叉烧拼烧肉饭；豉油鸡饭
拌壹桶干拌冒菜(西电南校区店),新综合楼内,10:00-22:00,双平台,干拌麻辣冒菜；番茄拌冒菜；肥牛干拌冒菜
沪上阿姨鲜果茶(西电长安校区店),新综合楼内,09:00-20:00,双平台,厚芋泥波波奶茶；杨枝甘露；鲜果茶；血糯米奶茶
贵州牛肉粉,西综合楼一层,09:30-21:30,双平台,清汤贵州牛肉粉；红烧牛肉粉；酸汤牛肉粉
馋嘴烤鸭饭(金芙蓉店),西综合楼海棠二路252号,10:00-21:30,双平台,招牌脆皮烤鸭饭；烤鸭双拼饭
川湘小厨(多味居店),西综合楼多味居,10:00-21:00,双平台,小炒黄牛肉；酸豆角肉末；辣椒炒肉
广东甜品(西电店),西综合楼海棠二路附近,10:30-22:00,双平台,双皮奶；杨枝甘露；芒果班戟；芋圆西米露
清真兰州拉面(西电店),西综合楼X-2-01,07:30-21:00,双平台,清真兰州牛肉拉面；牛肉拌面；牛肉炒拉条
西逅手工披萨(西电店),新综合楼X-1-13-3,10:00-22:00,双平台,手工牛肉披萨；奥尔良烤鸡披萨；芝士培根披萨
阅悦咖啡(西电南校区店),新综合楼樱花大道附近,08:00-21:00,仅堂食,手冲美式；拿铁咖啡；卡布奇诺；焦糖拿铁
书亦烧仙草(西电南校区店),新综合楼X-1-13-2,10:00-23:00,双平台,经典书亦烧仙草；葡萄芋圆冻冻；茉莉奶绿；鸭屎香柠檬茶
美食坊盖浇饭,新综合楼一楼,10:30-21:30,双平台,鱼香肉丝盖浇饭；土豆烧牛肉盖浇饭；西红柿鸡蛋盖浇饭
老陕面(西电西综美食坊店),西综合楼1层2号,10:00-22:00,双平台,油泼面；臊子面；biangbiang面；西红柿鸡蛋面
霸舌生滚牛肉米粉(西电南校区店),新综合楼X-1-26,10:00-22:00,双平台,原汤吊龙牛肉粉；泡椒吊龙牛肉粉；番茄牛肉丸粉
王宴椒姬餐饮店,新综合楼xd-3053号,11:00-22:00,双平台,招牌椒麻鸡；藤椒肥牛饭；麻辣香锅
川湘会馆（西电新校区）,西综合楼二楼,11:00-21:00,双平台,小炒黄牛肉；剁椒鱼头；干锅有机花菜；麻婆豆腐
周记开心花甲(西电店),西综合楼西街1层,11:00-22:00,双平台,招牌花甲粉；锡纸金针菇；花甲+肥牛双拼
新疆烤肉饭(西电南校区店),西综合楼西街1层,10:30-21:30,双平台,招牌烤肉饭；烤肉+鸡排双拼饭；新疆炒米粉
E家寿司屋,西综合楼西街一层,10:30-21:00,双平台,招牌寿司卷；三文鱼寿司；鳗鱼寿司；寿司拼盘
黄银旺鸡公煲餐饮店,西综合楼一层12-1号,11:00-22:00,双平台,小份鸡公煲；中份鸡公煲；配菜
小四川小炒西电店,西综合楼二楼2-12,11:00-14:00 16:00-21:00,双平台,糖醋里脊；滑蛋牛肉；烤江团；外婆菜窝窝头；酸辣土豆丝；鱼香肉丝；回锅肉；麻婆豆腐
蘑菇爱上饭(西电店),西综合楼2层X-2-23号,10:30-21:30,双平台,招牌菌菇饭；黑椒牛肉饭；番茄牛腩饭
舌尖辣条(西电店),新综合楼X-1-24,10:00-22:00,双平台,手工辣条；辣条夹馍；麻辣豆皮
美食坊餐厅(西电店),西综合楼x-124,10:30-21:30,双平台,各类盖浇饭；面食；炒菜
吉品轩餐厅(西电店),西综合楼西街1层（原美味轩）,10:30-21:30,双平台,黄焖鸡米饭；排骨米饭；各类小炒
华莱士(西安电子科技大学店),新综合楼1层,08:00-23:00,双平台,香辣鸡排堡；鸡米花；蜜汁手扒鸡
张老三牛羊肉泡馍,西综合楼美食坊一楼,09:00-22:00,双平台,羊肉泡馍；牛肉泡馍；腊汁肉夹馍
云南傣家过桥米线麻辣拌,西综合楼西街1层24号,09:30-22:00,双平台,招牌过桥米线；番茄米线；酸辣米线；麻辣拌
韩国风味(西电店),西综合楼西街1层X-1-28号,09:00-21:00,双平台,韩式双人部队火锅；肥牛辛拉面；海苔肉松紫菜包饭；石锅拌饭；泡菜汤
正新鸡排(西电店),西综合楼西街1层X-1-10号,09:30-23:30,双平台,招牌鸡排；香酥鸡块；酸梅汤
绝味鸭脖(西电南校区店),新综合楼1层,10:00-22:00,双平台,鸭脖；鸭翅；素菜
同州食坊,西综合楼二层,11:00-21:00,双平台,炒菜；盖浇饭；大盘鸡
0090汉堡工厂,西综合楼负一层,10:00-22:00,双平台,牛肉汉堡；炸鸡套餐；薯条
小洺麻辣拌,西综合楼负一层,10:30-21:30,双平台,素菜；荤菜；汤底
燃也摇滚炒鸡,西综合楼负一层,11:00-21:00,双平台,摇滚炒鸡单人餐；双人餐；拌面
渝香源川菜纸包鱼店,西综合楼二楼,10:00-22:00,双平台,纸包鱼；扬州炒饭；鱼香肉丝；回锅肉；麻婆豆腐
沙县小吃(西电店),西综合楼海棠二路266号,08:00-22:30,双平台,蒸饺；葱油拌面；扁食汤；鸡腿饭
麻小鸭水煮肉片,西综合楼海棠二路252号,10:30-21:00,双平台,水煮肉片单人餐；水煮鱼单人餐
瑞幸咖啡(西电南校区店),东综合楼竹园一路248号,07:00-20:00,美团独家,生椰拿铁；标准美式；厚乳拿铁；陨石拿铁；小火山黑糖厚乳
肯德基(西电南校区店),老综合楼二楼,07:00-22:00,双平台,香辣鸡腿堡；新奥尔良烤鸡腿堡；吮指原味鸡；老北京鸡肉卷
三顾冒菜·麻辣烫(西电店),老综合楼一楼餐厅内,10:00-20:30,双平台,三顾招牌冒菜；番茄冒菜；麻辣烫单人餐
思曼家重庆老火锅(西电店),东综合楼D1-48,10:00-22:00,双平台,重庆老火锅；麻辣牛肉锅；毛肚肥牛套餐
张亮麻辣烫(西电店),东综合楼D-1-32号,10:00-21:00,双平台,骨汤麻辣烫；番茄麻辣烫；干拌麻辣拌
杨铭宇黄焖鸡米饭(西电店),东综合楼东街二层,08:30-22:00,双平台,招牌黄焖鸡米饭；香辣黄焖鸡米饭；黄焖排骨米饭
香八度(西电南校区店),东综合楼东街1层南区中厅,10:00-20:00,双平台,芒果千层；加州小饼；提子奶酥；奶油蛋糕
小杨粥铺(西电店),东综合楼D-1-47号,07:30-21:30,双平台,皮蛋瘦肉粥；小米南瓜粥；手工蒸饺；牛肉馅饼
库迪咖啡(西电南校区店),东综合楼竹园一路248号,07:00-20:00,双平台,生椰拿铁；五常米乳拿铁；流云茉莉轻乳茶；柚见冰沁美式；潘帕斯蓝生酪茉莉拿铁
蜜雪冰城(西电店),老综合楼D-1-16,10:00-22:30,双平台,冰鲜柠檬水；珍珠奶茶；摩天脆脆；满杯百香果
云鲜鲜·生烫牛肉米线(西电东综合楼店),东综合楼东街1层D-1-34号,10:30-21:30,双平台,招牌生烫牛肉米线；番茄肥牛米线；酸菜鱼片米线
煲仔正·老广州煲仔饭(西电南校区店),东综合楼内,10:00-21:00,双平台,腊味双拼煲仔饭；豉汁排骨煲仔饭；窝蛋牛肉煲仔饭
寂寞的鸭子(西电店),东综合楼竹园路附近,09:00-23:00,双平台,招牌鸭脖；藤椒鸭翅；卤藕片；卤鸡爪
擂饭(西电科大店),东综合楼内,10:00-21:30,双平台,擂椒皮蛋拌饭；辣椒炒肉擂饭；香辣鸡腿擂饭
五一大包(西电科大店),东综合楼一层,09:00-21:00,双平台,招牌鲜虾包；酱肉大包；梅干菜扣肉包；豆浆
有氧轻食(西电科大店),东综合楼竹园一路附近,10:00-21:00,双平台,低卡鸡胸肉轻食碗；黑椒牛肉荞麦面；金枪鱼蔬菜沙拉
运城大盘鸡拌面,东综合楼一楼D-1-31,10:00-21:30,双平台,大盘鸡拌面；招牌大盘鸡；香辣鸡块拌面
馋嘴佳鸡排·鱿鱼·烤猪蹄(西电店),东综合楼商业街1号,09:30-21:00,双平台,招牌大鸡排；铁板烤鱿鱼；香辣烤猪蹄
三米粥铺(西电店),东综合楼D-1-22,07:30-22:00,双平台,皮蛋瘦肉粥；拾全八宝粥；小米南瓜粥；手工鲜肉蒸饺；黑胡椒牛肉馅饼
淮南牛肉汤,东综合楼一层,09:00-21:30,双平台,淮南牛肉汤；千张牛肉粉丝汤；油酥烧饼
尔愉我炸,东综合楼东街1层D-1-19号,10:00-22:00,双平台,香酥炸串套餐；炸鸡柳；脆皮年糕
汉堡sweet(西电店),东综合楼一层,24小时营业,双平台,招牌牛肉汉堡；香辣鸡腿堡；脆皮炸鸡套餐
千里香馄饨,东综合楼竹园一路附近,07:30-21:30,双平台,招牌鲜肉小馄饨；三鲜大馄饨；紫菜虾皮馄饨
白记地锅鸡地锅鱼,东综合楼二楼,09:30-21:30,双平台,招牌地锅鸡；麻辣地锅鱼；贴饼子地锅排骨
重庆小面(东综合楼店),东综合楼一层,09:00-20:30,双平台,招牌重庆小面；豌杂面；红烧牛肉面
三顾诸葛烤串,东综合楼内,09:30-23:00,双平台,羊肉烤串；蜜汁烤鸡翅；烤五花肉；烤面筋
太和牛肉板面(西电店),东综合楼一层,09:30-21:30,双平台,太和牛肉板面；卤蛋宽板面；香辣羊肉板面
沂蒙山辣子炒鸡拌面,东综合楼一层,10:00-21:30,双平台,辣子炒鸡拌面；香辣炒鸡盖饭
半亩良田排骨米饭(西电南校区店),东综合楼内,10:00-21:30,双平台,酱香排骨米饭；香辣排骨米饭；土豆烧排骨饭
蒋记肉夹馍,东综合楼东街一层30号,07:30-21:00,双平台,腊汁肉夹馍；纯瘦肉夹馍；凉皮
馍鲜森炸串店,东综合楼D-1-21号,10:00-22:00,双平台,夹馍炸串；炸鸡排夹馍；香辣炸串拼盘
百碗香排骨米饭锡纸烧,东综合楼东街2层52号,10:00-22:00,双平台,招牌排骨米饭；锡纸金针菇肥牛；锡纸花甲粉
霸小猪烧腊猪脚饭(西电店),东综合楼内,10:00-21:30,双平台,招牌隆江猪脚饭；广式烧鸭饭；烧腊双拼饭
台湾卤肉饭(西电店),东综合楼内,10:30-21:00,双平台,招牌台式卤肉饭；卤肉鸡排双拼饭
渝州小厨,东综合楼内,09:00-23:30,双平台,重庆毛血旺；辣子鸡丁；水煮肉片；鱼香肉丝
第1佳大鸡排(西电店),东综合楼东街一层D-1-26号,10:00-22:00,双平台,招牌大鸡排；甘梅地瓜条；盐酥鸡
三上山火锅,东综合楼三楼,10:00-22:00,双平台,麻辣牛肉火锅；番茄肥牛火锅
川页屋炸鸡饭专门店(西电店),东综合楼内,10:00-21:00,双平台,日式唐扬炸鸡饭；照烧鸡排饭；咖喱炸鸡饭
膳当家黄焖鸡米饭(电子科技大学店),老综合楼东楼2层D-2-48号,09:00-22:00,美团独家,经典黄焖鸡；鲍汁茄子煲；黄焖排骨
坤瑞烤汁饭店,东综合楼一楼1-41-3,10:30-21:30,双平台,招牌烤汁饭；黑椒烤肉饭；蜜汁叉烧饭
重庆鸡公煲麻辣香锅(西安电子科技大学店),东综合楼东街D-2-57号,10:00-22:00,双平台,小份鸡公煲；麻辣香锅；中份鸡公煲
化隆牛肉面(西电店),东综合楼内,07:00-21:00,双平台,兰州牛肉面；牛肉拉面；牛肉炒面；牛肉盖浇饭
杨国福麻辣烫(竹园一路店),东综合楼东街一层,09:00-21:00,美团独家,骨汤麻辣烫；番茄麻辣烫；麻辣拌
老潼关肉夹馍(西电老综店),东综合楼一楼,07:30-21:30,双平台,腊汁肉夹馍；凉皮；冰峰；套餐
五谷渔粉(西电老综店),东综合楼二楼,10:30-21:30,双平台,招牌五谷渔粉；番茄渔粉；麻辣渔粉；肥牛渔粉
川渝冒菜(西电店),东综合楼二楼,10:30-21:30,双平台,素菜；荤菜；汤底
重庆煲王,东综合楼二楼,11:00-21:00,双平台,小份煲；中份煲；配菜
鱼之漫豚骨拉面,东综合楼一楼,10:30-21:30,双平台,招牌豚骨拉面；番茄拉面；加面
齐鲁二叔大块牛肉面,东综合楼一楼,10:30-21:00,仅堂食,大块牛肉面；牛肉拌面；肉夹馍
亦鱼亦饭,东综合楼二楼,10:30-21:00,淘宝闪购独家,酸菜鱼米饭；番茄鱼米饭；麻辣鱼米饭
蜀渝蜀二菜馆(西电店),东综合楼二楼,11:00-21:00,双平台,鱼香肉丝；水煮肉片；干锅土豆
三米粥铺(家属区东门店),南校区家属区东门附近,24小时营业,双平台,皮蛋瘦肉粥；拾全八宝粥；小米南瓜粥；手工鲜肉蒸饺；手工鲜肉小笼包；黑胡椒牛肉馅饼
金哥烧烤·烤肉饭,南校区家属区B2-1,09:00-21:00,双平台,招牌烤肉拌饭；烧烤五花肉饭；黑椒牛肉烤肉饭
万煲行蹄花鸡公煲,南校区家属区周边,10:30-22:00,双平台,招牌蹄花鸡公煲；麻辣鸡公煲
鳗鳗行·鳗鱼饭(西电店),南校区家属区周边,10:30-21:30,双平台,蒲烧鳗鱼饭；肥牛鳗鱼双拼饭
嘎嘎香肉鸡卷饼,南校区家属区B区15号,08:00-20:00,双平台,招牌鸡肉卷饼；奥尔良烤鸡卷饼；培根鸡蛋卷饼
沪上龙虾拌面·蟹黄拌饭(西电店),南校区家属区周边,10:30-22:00,双平台,招牌蟹黄拌饭；小龙虾拌面
东北王·爆汁大油边拌饭,南校区家属区周边,10:30-21:30,双平台,爆汁大油边拌饭；东北烤肉拌饭
咖喱加壹,南校区家属区周边,10:30-21:30,双平台,日式炸猪排咖喱饭；肥牛咖喱饭；鸡排咖喱饭
家属区家常菜馆,南校区家属区1号楼底商,11:00-21:00,双平台,西红柿炒鸡蛋；青椒肉丝；红烧肉；大盘鸡
老西安面馆(家属区店),南校区家属区3号楼底商,10:30-21:30,双平台,油泼面；臊子面；biangbiang面；肉夹馍
川味小厨(家属区店),南校区家属区5号楼底商,11:00-21:00,双平台,麻婆豆腐；鱼香肉丝；水煮肉片；干锅土豆
鲜果时光(家属区店),南校区家属区2号楼底商,10:00-22:00,双平台,鲜榨西瓜汁；芒果汁；水果捞；各类果切
便民早餐店(家属区店),南校区家属区1号楼底商,06:30-10:00,双平台,豆浆；油条；包子；茶叶蛋；胡辣汤
烧烤大排档(家属区店),南校区家属区南门西侧,17:00-23:00,双平台,烤羊肉串；烤鸡翅；烤茄子；炒面
黄焖鸡米饭(家属区店),南校区家属区4号楼底商,10:30-21:30,双平台,小份黄焖鸡；中份黄焖鸡；配菜
兰州拉面(家属区店),南校区家属区南门东侧,07:00-21:30,双平台,兰州牛肉面；牛肉炒面；牛肉盖浇饭；大盘鸡
大碗小碗火锅便当,南校区家属区1号楼底商,11:00-21:00,双平台,单人火锅便当；双人套餐；配菜
初味柠檬鱼米饭,南校区家属区2号楼底商,10:30-21:30,双平台,招牌柠檬鱼米饭；番茄鱼米饭；酸菜鱼米饭
派克兄弟汉堡,南校区家属区3号楼底商,10:00-22:00,双平台,牛肉汉堡；炸鸡套餐；薯条
麻辣面对面精品重庆小面,南校区家属区4号楼底商,10:30-21:30,双平台,重庆小面；豌杂面；牛肉面
胖子小炒(朵颐餐厅),南校区家属区5号楼底商,11:00-21:00,双平台,青椒肉丝；西红柿炒鸡蛋；水煮肉片
橙意满满鲜榨果汁零食店,南校区家属区2号楼底商,10:00-22:00,双平台,鲜榨西瓜汁；芒果汁；水果捞；各类零食
咪一咻创意鲜饮(西电店),南校区家属区3号楼底商,10:00-22:00,双平台,珍珠奶茶；柠檬水；草莓圣代
老潼关肉夹馍(家属区店),南校区家属区南门东侧,07:30-21:30,双平台,腊汁肉夹馍；凉皮；冰峰；套餐
蜀渝蜀二川菜(家属区店),南校区家属区5号楼底商,11:00-21:00,双平台,鱼香肉丝；水煮肉片；干锅土豆
科苑酒店餐厅,西电科大家属院东南院38号楼北侧,11:00-21:00,双平台,炒菜；盖浇饭；包间可预订
拾之味特色拌饭,海棠餐厅一层03号档口,11:00-13:00 17:00-19:00,双平台,卤肉饭；金枪鱼饭；照烧鸡扒饭；香辣牛腩饭
饸饹面,海棠餐厅一层05号档口,11:00-13:00 17:00-19:00,双平台,干拌肉臊面；红烧牛肉面；西红柿鸡蛋面
大福焖面,海棠餐厅一层09号档口,11:00-13:00 17:00-19:00,双平台,素小炒焖面；肉末烧豆角焖面；土豆烧肉焖面
营养套餐,海棠餐厅一层06号档口,11:00-13:00 17:00-19:00,双平台,一荤两素；两荤一素；三荤一素
东北砂锅面,海棠餐厅一层37号档口,11:00-13:00 17:00-19:00,双平台,砂锅面；砂锅米线；砂锅土豆粉
小碗菜 锅巴饭,海棠餐厅一层38号档口,11:00-13:00 17:00-19:00,双平台,小碗菜；锅巴饭
焖鸡拌饭,海棠餐厅二层06号档口,11:00-13:00 17:00-19:00,双平台,黄焖鸡拌饭；黄焖排骨拌饭
辣椒炒肉,海棠餐厅二层16-17号档口,11:00-13:00 17:00-19:00,双平台,辣椒炒肉盖浇饭；小炒黄牛肉盖浇饭
笼王蒸面,海棠餐厅二层20号档口,11:00-13:00 17:00-19:00,双平台,招牌蒸面；牛肉蒸面；鸡蛋蒸面
北大仓麻辣烫,海棠餐厅二层24号档口,11:00-13:00 17:00-19:00,双平台,素菜；荤菜；汤底
营养快餐,丁香餐厅二层03-04号档口,11:00-13:00 17:00-19:00,双平台,一荤两素；两荤一素；三荤一素
昆吉双拼饭,丁香餐厅二层13号档口,11:00-13:00 17:00-19:00,双平台,鸡排+烤肉双拼；牛肉+鸡肉双拼
小炒鸡拌饭,丁香餐厅二层14号档口,11:00-13:00 17:00-19:00,双平台,小炒鸡拌饭；小炒牛肉拌饭
大飞炖肉饭,丁香餐厅二层17号档口,11:00-13:00 17:00-19:00,双平台,红烧肉饭；炖排骨饭；炖牛肉饭
羊杂面,丁香餐厅二层19号档口,11:00-13:00 17:00-19:00,双平台,羊杂面；羊汤面；牛肉汤面
煲仔饭,丁香餐厅二层07号档口,11:00-13:00 17:00-19:00,双平台,广式腊肠煲仔饭；腊味双拼煲仔饭
`;

export const communityPlatformVendors: FoodVendor[] = buildCommunityPlatformVendors(rawRows);

export const communityPlatformStats = {
  vendorCount: communityPlatformVendors.length,
  dishCount: communityPlatformVendors.reduce((sum, vendor) => sum + vendor.items.length, 0),
};

function buildCommunityPlatformVendors(rows: string): FoodVendor[] {
  return rows
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(parseRow)
    .filter((row): row is ParsedRow => Boolean(row))
    .filter((row) => !shouldSkipVendor(row.name, row.location))
    .map(rowToVendor)
    .filter((vendor) => vendor.items.length > 0);
}

interface ParsedRow {
  name: string;
  location: string;
  hours: string;
  platform: string;
  menuText: string;
}

function parseRow(line: string): ParsedRow | null {
  const parts = line.split(",");
  if (parts.length < 5) return null;
  const [name, location, hours, platform, ...menuParts] = parts;
  return {
    name: name.trim(),
    location: location.trim(),
    hours: hours.trim(),
    platform: platform.trim(),
    menuText: menuParts.join(",").trim(),
  };
}

function rowToVendor(row: ParsedRow): FoodVendor {
  const area = inferArea(row.location);
  const floor = inferFloor(row.location);
  const windowNo = inferWindowNo(row.location);
  const channel = area.includes("餐厅") ? "canteen" : "nearby";
  const supportedChannels = inferSupportedChannels(channel, row.platform);
  const name = cleanVendorName(row.name);
  const dishNames = normalizeDishNames(row.menuText, name);
  const tags = inferVendorTypes(`${name} ${dishNames.join(" ")}`);
  const available = inferAvailablePeriods(row.hours);
  const locationHint = [area, floor, windowNo ? `${windowNo}号档口` : "", row.location].filter(Boolean).join(" · ");

  return {
    id: `platform-${slugify(area)}-${slugify(name)}`,
    name: area.includes("餐厅") && windowNo ? `${area} ${windowNo}# · ${name}` : name,
    campus: "south",
    channel,
    supportedChannels,
    area,
    floor,
    windowNo,
    windowName: name,
    locationHint,
    distanceMinutes: distanceForArea(area),
    deliveryMinutes: supportedChannels.includes("delivery") ? 25 : undefined,
    tags,
    source,
    sourceTitle,
    updatedAt,
    sourceMethod: "manual-review",
    reviewStatus: "approved",
    items: dishNames.map((dishName, index) =>
      rowToItem({
        dishName,
        vendorName: name,
        vendorTypes: tags,
        area,
        floor,
        windowNo,
        locationHint,
        hours: row.hours,
        platform: row.platform,
        available,
        index,
      }),
    ),
  };
}

function rowToItem({
  dishName,
  vendorName,
  vendorTypes,
  area,
  floor,
  windowNo,
  locationHint,
  hours,
  platform,
  available,
  index,
}: {
  dishName: string;
  vendorName: string;
  vendorTypes: FoodType[];
  area: string;
  floor?: string;
  windowNo?: string;
  locationHint: string;
  hours: string;
  platform: string;
  available: MealPeriod[];
  index: number;
}): FoodItem {
  const itemTypes = inferItemTypes(`${vendorName} ${dishName}`, vendorTypes);
  return {
    id: `platform-${slugify(area)}-${slugify(vendorName)}-${slugify(dishName)}-${index}`,
    name: dishName,
    types: itemTypes,
    heat: inferHeat(`${vendorName} ${dishName}`),
    popularity: inferPopularity(dishName, index),
    available,
    description: `${locationHint}，${platform}，营业 ${hours}。`,
    windowNo,
    windowName: vendorName,
    locationHint,
    sourceMethod: "manual-review",
    reviewStatus: "approved",
  };
}

function shouldSkipVendor(name: string, location: string) {
  const text = `${name} ${location}`;
  return /教苑服务中心|晨光文具|便利店|百货超市|裕丰缘|马金龙|豫鑫隆|8天便利店/.test(text);
}

function cleanVendorName(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[（(](?:西电|西安电子科技大学|电子科技大学|西电南校区|西电南校|西电店|西综店|家属区店|竹园一路店|西电老综店|西电新校区|电子科大店|教苑服务中心店|西电西综美食坊店)[^）)]*[）)]/g, "")
    .replace(/[（(]西安电子科技大学店[）)]/g, "")
    .replace(/\s+/g, "")
    .trim();
}

function normalizeDishNames(menuText: string, vendorName: string) {
  const dishes = menuText
    .split(/[；;]/)
    .map(cleanDishName)
    .filter(Boolean)
    .filter((dishName) => !isSideOrGenericDish(dishName));
  const unique = Array.from(new Set(dishes));
  if (unique.length > 0) return unique;
  const fallback = fallbackDishName(vendorName);
  return fallback ? [fallback] : [];
}

function cleanDishName(value: string) {
  return value
    .normalize("NFKC")
    .replace(/人均?\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?元(?:\/(?:斤|份|串|个|100g))?/g, "")
    .replace(/\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?元(?:\/(?:斤|份|串|个|100g))?/g, "")
    .replace(/\d+(?:\.\d+)?-\d+(?:\.\d+)?元/g, "")
    .replace(/[（(][^）)]*(?:原|新开业|店)[^）)]*[）)]/g, "")
    .replace(/^\s*(?:招牌|经典|原味)\s*/, (match) => (match.includes("原味") ? "原味" : ""))
    .replace(/\s+/g, "")
    .replace(/[：:，,。]+$/g, "")
    .trim();
}

function isSideOrGenericDish(name: string) {
  if (!name || name.length < 2) return true;
  if (/^(配菜|素菜|荤菜|汤底|加面|加炸蛋|加肥肠|米饭|拌面|烤肠|薯条|鸡米花|包间可预订|各类零食)$/.test(name)) return true;
  if (/^(各类|炒菜|面食|小炒|中份|双人餐|套餐)$/.test(name)) return true;
  if (/配菜|素菜|荤菜|汤底|包间/.test(name)) return true;
  if (/^各类/.test(name) && !isDrinkOrDessert(name)) return true;
  return false;
}

function fallbackDishName(vendorName: string) {
  if (/麻辣烫|麻辣拌|冒菜|麻辣香锅|鸡公煲|煲王/.test(vendorName)) return vendorName.replace(/餐饮店|店$/g, "");
  if (/美食坊餐厅|同州食坊|科苑酒店餐厅/.test(vendorName)) return vendorName;
  return "";
}

function inferArea(location: string) {
  if (location.includes("海棠餐厅一层")) return "海棠一层餐厅";
  if (location.includes("海棠餐厅二层")) return "海棠二层餐厅";
  if (location.includes("丁香餐厅二层")) return "丁香二层餐厅";
  if (/家属区|家属院/.test(location)) return "家属区";
  if (/老综合楼|东综合楼/.test(location)) return "老综";
  return "新综";
}

function inferFloor(location: string) {
  if (/负一层/.test(location)) return "负一层";
  if (/[三3]层|三楼|3楼/.test(location)) return "三层";
  if (/[一1]层|一楼|1层|X-1|x-1|XX-1|XB|西街1层|东街1层|D-1|d-1|D1-/.test(location)) return "一层";
  if (/[二2]层|二楼|2层|X-2|x-2|D-2|d-2|D2-/.test(location)) return "二层";
  return undefined;
}

function inferWindowNo(location: string) {
  const match = location.match(/(?:一层|二层)?([0-9]{1,2}(?:-[0-9]{1,2})?)号档口/);
  return match?.[1];
}

function inferSupportedChannels(primary: Channel, platform: string): Channel[] {
  if (primary === "canteen") return ["canteen"];
  if (platform.includes("仅堂食")) return [primary];
  return Array.from(new Set([primary, "delivery"]));
}

function inferAvailablePeriods(hours: string): MealPeriod[] {
  if (/24小时/.test(hours)) {
    return ["breakfast", "lunch", "dinner", "late"];
  }
  const periods = new Set<MealPeriod>();
  const ranges = [...hours.matchAll(/(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})/g)].map((match) => ({
    start: Number(match[1]) + Number(match[2]) / 60,
    end: Number(match[3]) + Number(match[4]) / 60,
  }));
  for (const range of ranges) {
    const end = range.end < range.start ? range.end + 24 : range.end;
    if (range.start < 10 && end > 6) periods.add("breakfast");
    if (range.start < 14 && end > 10.5) periods.add("lunch");
    if (range.start < 20.5 && end > 16.5) periods.add("dinner");
    if (end >= 22.5 || range.end < range.start) periods.add("late");
  }
  return periods.size ? [...periods] : ["lunch", "dinner"];
}

function inferVendorTypes(text: string): FoodType[] {
  return inferItemTypes(text, []);
}

function inferItemTypes(text: string, fallback: FoodType[]): FoodType[] {
  const types = new Set<FoodType>();
  const inheritedConstraints = fallback.filter((type) => type === "halal" || type === "vegetarian");
  inheritedConstraints.forEach((type) => types.add(type));

  if (/清真/.test(text)) types.add("halal");
  if (isDrinkOrDessert(text)) types.add("drink");
  if (/汉堡|牛堡|凤梨堡|巨无霸|华莱士|肯德基|麦当劳|塔斯汀|波乐堡|0090|派克|意面|三明治|寿司|披萨|帕尼尼|沙拉|轻食|KPRO|麦乐鸡|原味鸡|炸鸡/.test(text)) types.add("western");
  if (/饭|盖浇|黄焖鸡|烤肉饭|拌饭|煲仔|便当|炒鸡|小炒|川菜|湘菜|粤菜|东北菜|鸡公煲|炒菜|大盘鸡|煲|米饭|猪脚饭|烤鸭饭|鳗鱼饭|烤鱼饭|卤肉饭|擂饭|地锅鸡|地锅鱼|火锅|酸菜鱼|纸包鱼|水煮|毛血旺|锅包肉|地三鲜|烧鸭|叉烧|咖喱|轻食碗/.test(text)) types.add("rice");
  if (/面|粉|米线|拉面|板面|泡馍|肉夹馍|凉皮|擀面皮|螺蛳粉|渔粉|小面|蒸面|焖面|馄饨|馍/.test(text)) types.add("noodle");
  if (/鸡排|鸭脖|辣条|花甲|烧烤|烤串|炸串|串|饭团|手抓饼|卷饼|小吃|包子|大包|小笼包|油条|蒸饺|馅饼|烧饼|豆皮|鸭翅|鸡翅|鸡爪|卤味|卤鸭|鱿鱼|烤猪蹄|紫菜包饭|炸鸡柳|盐酥鸡|年糕|鸡块|蛋挞|粗薯/.test(text)) types.add("snack");
  if (/辣|麻|川|湘|椒|冒菜|香锅|螺蛳|水煮|鸡公煲|酸辣|毛血旺|火锅/.test(text)) types.add("spicy");
  if (/粥|汤|轻食|沙拉|番茄|小米|豆浆|清汤|原汤|蒸饺|小笼包|馄饨|粤菜|双皮奶/.test(text)) types.add("light");
  if (/牛|羊|鸡|鸭|肉|鱼|排骨|肥牛|黄牛|五花|鸡蛋|培根|虾|花甲|猪|肠|毛肚|鳗鱼|金枪鱼/.test(text)) types.add("protein");
  if (/油泼|臊子|biang|泡馍|老潼关|老陕|肉夹馍|同州|凉皮|擀面皮|胡辣汤/.test(text)) types.add("local");
  if (!types.size && fallback.length) fallback.forEach((type) => types.add(type));
  if (!types.size) types.add("rice");
  return [...types];
}

function isDrinkOrDessert(text: string) {
  if (/茶泡饭|茶香鸡|茶叶蛋|茶树|蜜汁|烤汁饭|甜皮鸭|甜辣|酸甜|香甜豆沙包|甜饭团|水果玉米|柠檬鱼米饭/.test(text)) {
    return false;
  }
  return /咖啡|奶茶|轻乳茶|烧仙草|果汁|柠檬水|柠檬茶|柠檬汁|鲜饮|鲜榨|蜜雪|书亦|益禾堂|茗花有煮|古茗|茶话弄|茶百道|1点点|库迪|幸运咖|沪上阿姨|兵立王|阅悦|贡茶|拿铁|美式|卡布奇诺|玛奇朵|奶绿|奶青|果茶|红茶|阿华田|波霸|麻薯|圣代|水果捞|(?:时令|自选|各类)?水果$|果切|鲜果|酸梅汤|冰峰|可乐|酸奶|豆浆|杨枝甘露|摩天脆脆|饮料|水吧|甜品|双皮奶|班戟|西米露|酒酿|蛋糕|千层|泡芙|奶酥|小贝|小饼|吐司|面包|西点|布丁|桂花引|梅占摇红|长安荔枝|南山烟雨|葡玉问墨/.test(text);
}

function inferHeat(text: string): HeatLevel {
  if (/麻辣|重辣|香辣|辣椒|冒菜|香锅|水煮|螺蛳|剁椒/.test(text)) return "medium";
  if (/泡椒|藤椒|椒麻|酸辣|辣条|川|湘|鸡公煲/.test(text)) return "mild";
  return "none";
}

function inferPopularity(_dishName: string, index: number) {
  return Math.max(0.68, 0.9 - index * 0.04);
}

function distanceForArea(area: string) {
  if (area === "家属区") return 15;
  if (area.includes("餐厅")) return 7;
  return 9;
}

function slugify(value: string) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
