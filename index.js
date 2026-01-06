// 定义主逻辑函数
const startTerminal = () => {
    'use strict';
    console.log('[战术终端] 正在启动...');

    // ==========================================
    // 1. 基础依赖与环境准备
    // ==========================================
    
    // 清理旧实例，防止重复加载堆叠
    const oldInstance = document.getElementById('xb_phone_container');
    if (oldInstance) oldInstance.remove();

    // 简单的 lodash 安全读取替代方案
    const _safeGet = (obj, path, defaultValue) => {
        if (!obj) return defaultValue;
        const result = String(path).split('.').reduce((res, key) => (res !== null && res !== undefined) ? res[key] : undefined, obj);
        return result === undefined ? defaultValue : result;
    };

    // 动态加载 FontAwesome 图标库
    if (!document.querySelector('link[href*="font-awesome"]')) {
        const fa = document.createElement('link');
        fa.rel = 'stylesheet';
        fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
        document.head.appendChild(fa);
    }

    // ==========================================
    // 2. 核心数据库 (源自 终端.txt - 完整无删减)
    // ==========================================

    const mapDatabase = {
        'atlas': {
            name: '阿特拉斯城',
            desc: '混凝土深渊 | 暴雨',
            image: 'https://i.postimg.cc/Jh1CHVd3/unnamed.png', 
            markers: [
                {x: 72, y: 20, name: '天穹区 (安全)', color: '#4caf50'},
                {x: 45, y: 70, name: '大裂谷广场', color: '#ff9800'},
                {x: 48, y: 50, name: '铁锈大桥', color: '#ff9800'},
                {x: 18, y: 30, name: '核电站 (禁区)', color: '#ff4444'},
                {x: 75, y: 85, name: '旧港口区', color: '#ff9800'},
                {x: 88, y: 60, name: '中央公园温室', color: '#ff9800'}
            ]
        },
        'diablo': {
            name: '圣迪亚布洛',
            desc: '焦热荒原 | 尘暴',
            image: 'https://i.postimg.cc/mrwRm2F5/unnamed-(2).png', 
            markers: [
                {x: 82, y: 18, name: '圣海伦娜修道院', color: '#4caf50'},
                {x: 53, y: 70, name: '666号公路', color: '#ff9800'},
                {x: 85, y: 45, name: '星光大道', color: '#ff9800'},
                {x: 25, y: 50, name: '干涸河床', color: '#ff9800'},
                {x: 80, y: 80, name: '疾控中心 (禁区)', color: '#ff4444'}
            ]
        },
        'fortuna': {
            name: '福尔图娜市',
            desc: '霓虹死域 | 极热',
            image: 'https://i.postimg.cc/yxwzDDws/unnamed-(3).png', 
            markers: [
                {x: 15, y: 40, name: '幸运大坝', color: '#4caf50'},
                {x: 45, y: 65, name: '黄金大道', color: '#ff9800'},
                {x: 53, y: 50, name: '幻影赌场', color: '#ff9800'},
                {x: 75, y: 15, name: '51号扇区 (禁区)', color: '#ff4444'},
                {x: 85, y: 65, name: '太阳能镜场', color: '#ff9800'}
            ]
        },
        'evermist': {
            name: '永雾城',
            desc: '真菌雨林 | 毒雾',
            image: 'https://i.postimg.cc/MZrZkT3r/unnamed-(1).png', 
            markers: [
                {x: 43, y: 25, name: '太空针塔', color: '#4caf50'},
                {x: 15, y: 20, name: '迷雾岛', color: '#4caf50'},
                {x: 32, y: 60, name: '生态球', color: '#ff9800'},
                {x: 75, y: 55, name: '波音组装厂', color: '#ff9800'},
                {x: 50, y: 90, name: '地下旧城区 (禁区)', color: '#ff4444'}
            ]
        },
        'borealis': {
            name: '波瑞利斯',
            desc: '永冻冰原 | 极寒',
            image: 'https://i.postimg.cc/RZmZdYD9/unnamed-(4).png', 
            markers: [
                {x: 80, y: 40, name: '地热核心', color: '#4caf50'},
                {x: 68, y: 75, name: '巨蛋体育场', color: '#4caf50'},
                {x: 40, y: 60, name: '冰封大湖', color: '#ff9800'},
                {x: 25, y: 25, name: '钢铁厂废墟', color: '#ff9800'},
                {x: 45, y: 45, name: '核子破冰船 (禁区)', color: '#ff4444'}
            ]
        }
    };
    
    let currentMapId = 'atlas';

    const abilityData = [
      {
        id: 'type_r', name: '毁灭系 (Type-R)', icon: 'fa-fist-raised', color: '#ff4444',
        desc: '肌肉纤维与骨骼密度的千倍增殖。',
        skills: [
          {name: '泰坦之握', detail: '徒手撕开坦克装甲，能将汽车当棒球扔。'},
          {name: '骨刺爆杀', detail: '从体内瞬间爆射出骨刺，造成范围穿刺伤害。'},
          {name: '再生甲壳', detail: '受到伤害后迅速在伤口处生成黑色角质层。'}
        ],
        sideEffect: '身体会巨大化或异形化，难以穿戴常规装备，食量是常人的10倍。'
      },
      {
        id: 'type_p', name: '掠食系 (Type-P)', icon: 'fa-bolt', color: '#ffeb3b',
        desc: '神经反应速度的量子级提升与感官特化。',
        skills: [
          {name: '子弹时间', detail: '肾上腺素过载，使周围世界仿佛静止。'},
          {name: '相位移动', detail: '利用极高爆发速度产生类似瞬移的残影。'},
          {name: '全域感知', detail: '听觉或嗅觉视觉化，能穿墙透视生物热能。'}
        ],
        sideEffect: '极易能量耗尽导致低血糖晕厥，对强光和噪音极度敏感。'
      },
      {
        id: 'type_e', name: '辐射系 (Type-E)', icon: 'fa-radiation', color: '#00e676',
        desc: '细胞线粒体变异，将生物能转化为热能、电能或毒素。',
        skills: [
          {name: '赤红过载', detail: '全身血液沸腾，释放高温蒸汽或火焰。'},
          {name: '酸蚀血雾', detail: '血液具有强酸性，可作为武器喷吐。'},
          {name: '生物电弧', detail: '神经系统产生高压电，可触碰电焦敌人。'}
        ],
        sideEffect: '体温常年高于40度，过度使用会烧毁自身血管。'
      },
      {
        id: 'type_h', name: '蜂巢系 (Type-H)', icon: 'fa-brain', color: '#b388ff',
        desc: '模拟“母体”的脑波频率，干涉其他感染者。',
        skills: [
          {name: '尸潮指令', detail: '强制命令低级丧尸不攻击自己或攻击指定目标。'},
          {name: '恐惧尖啸', detail: '发出次声波，让生物体产生本能的恐惧僵直。'},
          {name: '精神链接', detail: '与队友共享视野或在脑内无声交流。'}
        ],
        sideEffect: '极易导致SAN值崩溃，甚至被丧尸的集体意识反噬同化。'
      }
    ];

    const implantData = [
      {
        category: '战斗类模块',
        items: [
          {name: '骨刃伸缩鞘', source: '疾风丧尸前臂', effect: '指关节/手肘刺出骨刺，切割伤害。副作用：皮肤反复撕裂。'},
          {name: '酸蚀唾液腺', source: '喷吐者喉囊', effect: '喷射5米腐蚀性酸液。副作用：牙齿/嘴唇腐烂，失去味觉。'},
          {name: '放电神经结', source: '变异电鳗/雷击焦尸', effect: '接触释放高压生物电麻痹敌人。副作用：需双倍热量，损坏电子设备。'},
          {name: '反应性几丁质', source: '重装巨兽背部', effect: '皮下生成黑甲，受击硬化。副作用：身体沉重，无法游泳。'}
        ]
      },
      {
        category: '感官类模块',
        items: [
          {name: '回声定位耳蜗', source: '潜行者听觉神经', effect: '黑暗中通过声音轮廓透视。副作用：对噪音极度敏感。'},
          {name: '微光复眼', source: '夜魔眼球', effect: '完美夜视与动态捕捉。副作用：强光致盲，瞳孔昆虫化。'},
          {name: '血腥嗅球', source: '丧尸犬鼻黏膜', effect: '闻到500米内的血腥味。副作用：对腐臭味恶心。'}
        ]
      },
      {
        category: '生存类模块',
        items: [
          {name: '孢子过滤肺', source: '永雾城感染者', effect: '免疫毒气、孢子雾。副作用：呼吸带呼噜声。'},
          {name: '壁虎吸附掌', source: '潜行者手掌', effect: '在墙壁和天花板攀爬。副作用：指纹消失，皮肤粗糙。'},
          {name: '冬眠脂肪囊', source: '极寒冻尸', effect: '极饿/冷时进入假死低代谢。副作用：颈部长出脂肪块。'}
        ]
      },
      {
        category: '特殊功能类',
        items: [
          {name: '拟声声带', source: '尖啸者喉管', effect: '完美模仿丧尸嘶吼。副作用：声音沙哑，偶发怪叫。'},
          {name: '费洛蒙伪装腺', source: '母体丧尸', effect: '释放气味伪装成同类(10min)。副作用：体味极难闻。'},
          {name: '无底胃袋', source: '暴食者', effect: '消化腐肉、树皮等任何有机物。副作用：饥饿致痛，不吃会狂暴。'}
        ]
      }
    ];

    // ==========================================
    // 3. 变量读取与 MVU 联动逻辑
    // ==========================================
    
    // 默认数据结构 (防止变量未定义时报错)
    const DEFAULT_VARS = {
        stat_data: {
            系统: { 时间: ['12:00', ''], 地点: ['未知区域', ''], 天气: ['晴', ''] },
            房车: {
                状态: { 装甲: [100, ''], 燃料: [100, ''], 水源: [100, ''], 电力: [100, ''] },
                布局: [[]],
                储物箱: {}
            },
            角色: {
                状态: { HP: [100, ''], SAN: [100, ''], 饥饿: [0, ''], 口渴: [0, ''] },
                背包: [[]], 队伍: [[]], 异能: [[]], 植入物: [[]]
            }
        }
    };

    // 核心函数：读取数据并更新 UI
    async function updateTerminalData() {
        let data = DEFAULT_VARS;

        // 尝试从 MVU 或 window 获取最新变量
        if (window.Mvu && window.Mvu.getMvuData) {
             const mvuData = window.Mvu.getMvuData({ type: 'message', message_id: 'latest' });
             if (mvuData) data = mvuData;
        } else if (typeof window.getAllVariables === 'function') {
            data = window.getAllVariables() || DEFAULT_VARS;
        }

        // 辅助读取
        const getVal = (path, def) => {
            const val = _safeGet(data, `stat_data.${path}`, [def]);
            return Array.isArray(val) ? val[0] : val;
        };
        const getArr = (path) => {
            const arr = _safeGet(data, `stat_data.${path}`, [[]])[0];
            return Array.isArray(arr) ? arr.filter(i => typeof i !== 'string' || !i.startsWith('$')) : [];
        };

        // --- 更新 UI 元素 ---
        
        // 1. 顶部状态栏与房车数据
        const elTime = document.querySelector('.t-time'); if(elTime) elTime.innerText = getVal('系统.时间', '--:--');
        const elLoc = document.querySelector('.t-loc'); if(elLoc) elLoc.innerText = getVal('系统.地点', '未知');
        const elWth = document.querySelector('.t-wth'); if(elWth) elWth.innerText = getVal('系统.天气', '未知');
        
        // 首页的大字地点
        const elHomeLoc = document.getElementById('xb_home_loc');
        if(elHomeLoc) elHomeLoc.innerText = getVal('系统.地点', 'UNKNOWN SECTOR');

        // 房车仪表盘
        const setTxt = (id, val) => { const el = document.getElementById(id); if(el) el.innerText = val; };
        setTxt('v-armor', getVal('房车.状态.装甲', 0) + '%');
        setTxt('v-fuel', getVal('房车.状态.燃料', 0) + '%');
        setTxt('v-water', getVal('房车.状态.水源', 0) + 'L');
        setTxt('v-power', getVal('房车.状态.电力', 0) + '%');

        // 2. 身体状态 (带颜色逻辑)
        let hp = getVal('角色.状态.HP', 100);
        let san = getVal('角色.状态.SAN', 100);
        let food = 100 - getVal('角色.状态.饥饿', 0);
        let water = 100 - getVal('角色.状态.口渴', 0);

        const setColVal = (id, val, isBad) => {
            const el = document.getElementById(id);
            if(el) {
                el.innerText = val;
                el.style.color = isBad ? '#ef4444' : '#eee';
            }
        };
        setColVal('v-hp', hp, hp < 30);
        
        const elSan = document.getElementById('v-san');
        if(elSan) {
            elSan.innerText = san;
            elSan.style.color = san < 30 ? '#ef4444' : (san > 0 ? `hsl(${300 - san}, 90%, 75%)` : '#9ca3af');
        }
        setColVal('v-food', food, food < 20);
        setColVal('v-thirst', water, water < 20);

        // 3. 列表渲染 (通用函数)
        const renderList = (containerId, list, className, emptyText = '[空]') => {
            const el = document.getElementById(containerId);
            if(!el) return;
            el.innerHTML = '';
            if(!list || list.length === 0) {
                el.innerHTML = `<span style="color:#555;font-style:italic;font-size:10px;">${emptyText}</span>`;
                return;
            }
            list.forEach(item => {
                const text = typeof item === 'object' ? (item.名称 || item.name || '???') : item;
                const div = document.createElement('div');
                div.className = className;
                div.innerText = text;
                el.appendChild(div);
            });
        };

        // 渲染各个模块
        renderList('box-ability', getArr('角色.异能'), 'ability-tag');
        renderList('box-implant', getArr('角色.植入物'), 'implant-tag');
        renderList('box-pack', getArr('角色.背包'), 'item-tag');

        // 房车布局 (特殊样式)
        const layoutBox = document.getElementById('box-layout');
        if(layoutBox) {
            layoutBox.innerHTML = '';
            const layout = getArr('房车.布局');
            layout.forEach(item => {
                const text = typeof item === 'string' ? item : '模块';
                const cls = (text.includes('扩容') || text.includes('空')) ? 'mod-empty' : 'mod-installed';
                const div = document.createElement('div');
                div.className = `module-box ${cls}`;
                div.innerText = text;
                layoutBox.appendChild(div);
            });
        }

        // 储物箱 (键值对处理)
        const cargoBox = document.getElementById('box-cargo');
        if(cargoBox) {
            cargoBox.innerHTML = '';
            const cargo = _safeGet(data, 'stat_data.房车.储物箱', {});
            const entries = Object.entries(cargo).filter(([k]) => !k.startsWith('$'));
            if(entries.length === 0) {
                cargoBox.innerHTML = '<span style="color:#555;font-style:italic;font-size:10px;">[空]</span>';
            } else {
                entries.forEach(([k, v]) => {
                    const div = document.createElement('div');
                    div.className = 'item-tag';
                    div.innerText = `${k} x${Array.isArray(v) ? v[0] : v}`;
                    cargoBox.appendChild(div);
                });
            }
        }

        // 队伍
        const teamBox = document.getElementById('box-team');
        if(teamBox) {
            teamBox.innerHTML = '';
            const team = getArr('角色.队伍');
            if(team.length === 0) {
                teamBox.innerHTML = '<span style="color:#555;font-style:italic;font-size:10px;">[仅自己]</span>';
            } else {
                team.forEach(m => {
                    let name = typeof m === 'object' ? (m.姓名 || m.name) : m;
                    let hpInfo = (typeof m === 'object' && m.HP !== undefined) ? `[HP:${m.HP}]` : '';
                    const div = document.createElement('div');
                    div.className = 'squad-member';
                    div.innerHTML = `<span>👤 ${name}</span><span style="color:#666;">${hpInfo}</span>`;
                    teamBox.appendChild(div);
                });
            }
        }
    }

    // ==========================================
    // 4. UI 构建 (HTML & CSS)
    // ==========================================
    
    // 注入 CSS 样式 (合并了终端与状态栏的风格)
    const styleId = 'xb_terminal_style';
    if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            :root {
                --term-bg: #0d0d0d; --term-main: #ffb74d; --term-accent: #ff9800;
                --status-main-bg: #080808; --status-accent: #eab308; --status-text: #e5e5e5;
            }
            .xb_term_font { font-family: 'Segoe UI', 'Microsoft YaHei', sans-serif; }
            .xb_scan_line {
                background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0) 50%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.1));
                background-size: 100% 3px; position: absolute; inset: 0; pointer-events: none; z-index: 900; opacity: 0.3;
            }
            .xb_app_container {
                position: absolute; top: 32px; bottom: 48px; left: 0; right: 0;
                background: var(--term-bg); transform: scale(0.95); opacity: 0; pointer-events: none;
                transition: all 0.2s cubic-bezier(0.4, 0.0, 0.2, 1);
                z-index: 200; display: flex; flex-direction: column; overflow: hidden;
            }
            .xb_app_container.active { transform: scale(1); opacity: 1; pointer-events: auto; }
            
            /* 状态栏移植样式 */
            .panel-body { padding: 15px; background: var(--status-main-bg); height: 100%; overflow-y: auto; color: var(--status-text); font-size: 12px; }
            .dashed-line { border-top: 1px dashed #333; margin: 8px 0; width: 100%; height: 1px; opacity: 0.5; }
            .top-info { display: flex; justify-content: space-between; margin-bottom: 4px; font-weight: bold; }
            .section-title { display: flex; align-items: center; color: var(--status-accent); font-weight: bold; margin: 12px 0 6px; text-transform: uppercase; font-size: 12px; }
            .section-title::before { content: ''; width: 3px; height: 12px; background: var(--status-accent); margin-right: 6px; }
            .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 4px; }
            .stat-box { background: #161616; border-radius: 4px; padding: 6px 10px; display: flex; justify-content: space-between; border-left: 1px solid #333; }
            .stat-val { font-weight: bold; font-family: 'Courier New', monospace; }
            
            .tags-container { display: flex; flex-wrap: wrap; gap: 4px; padding-left: 10px; }
            .item-tag { background: #222; color: #ccc; border: 1px solid #444; padding: 2px 6px; font-size: 11px; border-radius: 2px; }
            .ability-tag { background: #2a0a2e; color: #e879f9; border: 1px solid #86198f; padding: 2px 6px; font-size: 11px; text-shadow: 0 0 2px #d946ef; }
            .implant-tag { background: #022c22; color: #2dd4bf; border: 1px solid #0f766e; padding: 2px 6px; font-size: 11px; }
            
            .layout-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; padding-left: 10px; }
            .module-box { padding: 4px 6px; font-size: 11px; text-align: center; border-radius: 2px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
            .mod-installed { background: #262626; border: 1px solid #525252; color: #e5e5e5; }
            .mod-empty { background: rgba(255,255,255,0.03); border: 1px dashed #444; color: #555; }
            .squad-member { display: flex; justify-content: space-between; background: #1a1a1a; padding: 4px 8px; border-left: 2px solid #555; margin-bottom: 4px; color: #bbb; }
            
            /* 地图与菜单 */
            .xb_map_menu_item { padding: 12px 15px; cursor: pointer; color: #888; border-left: 3px solid transparent; transition: all 0.2s; font-size: 13px; }
            .xb_map_menu_item:hover { background: rgba(255,255,255,0.05); color: #ccc; }
            .xb_map_menu_item.active { background: rgba(255, 183, 77, 0.1); color: var(--term-main); border-left-color: var(--term-main); font-weight: bold; }
            .xb_nav_btn { transition: all 0.1s; border-radius: 8px; cursor: pointer; }
            .xb_nav_btn:active { background: rgba(255,255,255,0.1); transform: scale(0.95); }
        `;
        document.head.appendChild(style);
    }

    // 完整的 DOM 结构
    const phoneContainer = document.createElement('div');
    phoneContainer.id = 'xb_phone_container';
    phoneContainer.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;display:flex;align-items:center;justify-content:center';

    const timeDisplay = '12:00'; // 初始占位

    phoneContainer.innerHTML = `
    <div id="xb_phone_frame" class="xb_term_font" style="position:relative;width:min(850px, 95vw);height:min(500px, 90vh);background:#1a1a1a;border:4px solid #2d2d2d;border-radius:16px;box-shadow:0 0 0 2px #111, 0 30px 60px rgba(0,0,0,0.8);overflow:hidden;display:flex;flex-direction:column;">
        
        <div style="height:32px;background:#050505;display:flex;justify-content:space-between;align-items:center;padding:0 20px;font-size:12px;color:var(--term-main);border-bottom:1px solid #333;z-index:500;">
            <div style="display:flex;gap:15px">
               <span style="font-weight:bold;background:var(--term-main);color:#000;padding:0 4px;border-radius:2px">ATLAS-OS V5.0</span>
               <span class="t-time" style="font-weight:bold;cursor:pointer">${timeDisplay}</span>
            </div>
            <div style="display:flex;gap:15px;font-size:10px;opacity:0.8">
              <span><i class="fas fa-wifi"></i> LINKED</span>
              <span><i class="fas fa-biohazard"></i> SAFE</span>
              <span><i class="fas fa-battery-full"></i> 98%</span>
            </div>
        </div>
        
        <div class="xb_scan_line"></div>

        <div id="xb_home" style="position:absolute;top:32px;bottom:48px;left:0;right:0;background:url('https://images.unsplash.com/photo-1519638399535-1b036603ac77?q=80&w=1000&auto=format&fit=crop') center/cover;z-index:100;display:flex;overflow:hidden">
            <div style="position:absolute;inset:0;background:rgba(0,0,0,0.6);"></div>
            
            <div style="position:relative;z-index:10;width:35%;padding:30px;border-right:1px solid rgba(255,255,255,0.1);display:flex;flex-direction:column;justify-content:center">
                <div style="border-left:4px solid var(--term-main);padding-left:15px;cursor:pointer">
                    <div style="font-size:12px;color:#888;margin-bottom:6px;letter-spacing:1px">SECTOR LOCATION</div>
                    <div id="xb_home_loc" style="font-size:28px;font-weight:bold;color:var(--term-main);text-transform:uppercase;line-height:1.1;text-shadow:0 0 15px rgba(255,183,77,0.2)">Loading...</div>
                </div>
                <div style="margin-top:30px;color:#aaa;font-size:13px;line-height:1.6">
                    <div><i class="fas fa-temperature-high" style="width:20px;text-align:center"></i> <span class="t-wth">--</span></div>
                    <div><i class="fas fa-wind" style="width:20px;text-align:center"></i> 3.5 m/s</div>
                </div>
            </div>

            <div style="position:relative;z-index:10;flex:1;padding:40px;display:flex;align-items:center;align-content:center;">
                <div id="xb_app_grid" style="display:grid;grid-template-columns:repeat(4, 1fr);gap:20px;width:100%">
                    </div>
            </div>
        </div>

        <div id="xb_app_ability" class="xb_app_container">
            <div style="height:40px;border-bottom:1px solid #333;display:flex;align-items:center;padding:0 20px;background:#151515;flex-shrink:0">
               <i class="fas fa-dna" style="color:var(--term-main);margin-right:10px"></i>
               <div style="font-weight:bold;color:#eee">异能档案库 (DATABASE)</div>
            </div>
            <div style="flex:1;overflow-y:auto;padding:20px;display:grid;grid-template-columns:1fr 1fr;gap:15px">
               <div id="xb_ability_list_L"></div>
               <div id="xb_ability_list_R"></div>
            </div>
        </div>

        <div id="xb_app_implants" class="xb_app_container">
            <div style="height:40px;border-bottom:1px solid #333;display:flex;align-items:center;padding:0 20px;background:#151515;flex-shrink:0">
               <i class="fas fa-microchip" style="color:#00e676;margin-right:10px"></i>
               <div style="font-weight:bold;color:#eee">植入物目录 (CYBERNETICS)</div>
            </div>
            <div style="flex:1;overflow-y:auto;padding:20px;">
               <div id="xb_implant_list"></div>
            </div>
        </div>

        <div id="xb_app_rv" class="xb_app_container">
            <div style="height:40px;border-bottom:1px solid #333;display:flex;align-items:center;padding:0 20px;background:#151515;flex-shrink:0">
               <i class="fas fa-truck" style="color:#f59e0b;margin-right:10px"></i>
               <div style="font-weight:bold;color:#eee">房车监控 (RV STATUS)</div>
            </div>
            <div class="panel-body">
                <div class="top-info">
                    <span>📅 <span class="t-time">--</span></span>
                    <span>📍 <span class="t-loc">--</span></span>
                    <span>🌡️ <span class="t-wth">--</span></span>
                </div>
                <div class="dashed-line"></div>
                
                <div class="section-title">🚜 UNIMOG "黑曼巴"</div>
                <div class="stat-grid">
                    <div class="stat-box"><div><span style="color:#ef4444;">🛡️</span> 装甲</div><div class="stat-val" id="v-armor">--</div></div>
                    <div class="stat-box"><div><span style="color:#f59e0b;">⛽</span> 燃料</div><div class="stat-val" id="v-fuel">--</div></div>
                    <div class="stat-box"><div><span style="color:#3b82f6;">💧</span> 水源</div><div class="stat-val" id="v-water">--</div></div>
                    <div class="stat-box"><div><span style="color:#22c55e;">⚡</span> 电力</div><div class="stat-val" id="v-power">--</div></div>
                </div>
                
                <div class="section-title">🏗️ 舱室布局</div>
                <div id="box-layout" class="layout-grid"></div>
            </div>
        </div>

        <div id="xb_app_self" class="xb_app_container">
            <div style="height:40px;border-bottom:1px solid #333;display:flex;align-items:center;padding:0 20px;background:#151515;flex-shrink:0">
               <i class="fas fa-user-astronaut" style="color:#d946ef;margin-right:10px"></i>
               <div style="font-weight:bold;color:#eee">身体监控 (BIO STATUS)</div>
            </div>
            <div class="panel-body">
                <div class="section-title">🤠 生理指标</div>
                <div class="stat-grid">
                    <div class="stat-box"><div><span style="color:#f87171;">❤️</span> 生命</div><div class="stat-val" id="v-hp">--</div></div>
                    <div class="stat-box"><div><span style="color:#d946ef;">👁️</span> SAN</div><div class="stat-val" id="v-san">--</div></div>
                    <div class="stat-box"><div><span style="color:#fbbf24;">🍗</span> 饱腹</div><div class="stat-val" id="v-food">--</div></div>
                    <div class="stat-box"><div><span style="color:#60a5fa;">💧</span> 水分</div><div class="stat-val" id="v-thirst">--</div></div>
                </div>
                <div class="dashed-line"></div>
                <div class="section-title">🧬 变异异能</div>
                <div id="box-ability" class="tags-container"></div>
                <div class="section-title">🦾 植入改造</div>
                <div id="box-implant" class="tags-container"></div>
                <div class="dashed-line"></div>
                <div class="section-title">👥 队伍列表</div>
                <div id="box-team" class="squad-list"></div>
            </div>
        </div>

        <div id="xb_app_pack" class="xb_app_container">
            <div style="height:40px;border-bottom:1px solid #333;display:flex;align-items:center;padding:0 20px;background:#151515;flex-shrink:0">
               <i class="fas fa-box-open" style="color:#2dd4bf;margin-right:10px"></i>
               <div style="font-weight:bold;color:#eee">物资管理 (INVENTORY)</div>
            </div>
            <div class="panel-body">
                <div class="section-title">🎒 随身背包</div>
                <div id="box-pack" class="tags-container"></div>
                <div class="section-title">📦 房车储物箱</div>
                <div id="box-cargo" class="tags-container"></div>
            </div>
        </div>

        <div id="xb_app_map" class="xb_app_container" style="background:#000;flex-direction:row">
            <div style="width:160px;background:#111;border-right:1px solid #333;display:flex;flex-direction:column;z-index:50">
               <div style="padding:15px;font-weight:bold;color:#eee;border-bottom:1px solid #333;font-size:14px"><i class="fas fa-globe"></i> 区域选择</div>
               <div id="xb_map_menu" style="flex:1;overflow-y:auto"></div>
               <div style="padding:10px;font-size:11px;color:#555;border-top:1px solid #222">ATLAS SAT-V2 ONLINE</div>
            </div>

            <div style="flex:1;position:relative;overflow:hidden;background:#050505">
                <div style="position:absolute;top:10px;left:10px;z-index:200;background:rgba(0,0,0,0.7);color:#fff;padding:5px 10px;border-radius:4px;font-size:12px;pointer-events:none"><i class="fas fa-mouse-pointer"></i> 拖拽移动地图</div>
                <div id="xb_map_container" style="width:100%;height:100%;position:relative;cursor:grab">
                    <div id="xb_map_inner" style="width:1920px;height:1080px;position:absolute;top:-200px;left:-400px;background-size:100% 100%;background-position:center;transition:background-image 0.3s"></div>
                </div>
            </div>
            
            <div id="xb_travel_confirm" style="position:absolute;inset:0;background:rgba(0,0,0,0.9);display:none;align-items:center;justify-content:center;z-index:500;flex-direction:column">
               <div style="width:300px;background:#1a1a1a;border:1px solid var(--term-main);padding:20px;text-align:center;box-shadow:0 0 20px rgba(255,183,77,0.2)">
                  <div style="color:var(--term-main);font-size:14px;margin-bottom:10px">CONFIRM NAVIGATION</div>
                  <div id="xb_travel_dest" style="font-size:20px;color:#fff;margin-bottom:20px;font-weight:bold">DESTINATION</div>
                  <div style="display:flex;gap:10px">
                     <button id="btn_cancel_travel" style="flex:1;padding:10px;background:transparent;border:1px solid #555;color:#aaa;cursor:pointer">ABORT</button>
                     <button id="btn_confirm_travel" style="flex:1;padding:10px;background:var(--term-main);border:none;color:#000;font-weight:bold;cursor:pointer">ENGAGE</button>
                  </div>
               </div>
            </div>
        </div>

        <div id="xb_app_settings" class="xb_app_container" style="background:#eee;color:#333;align-items:center;justify-content:center">
            <div style="width:60%;background:#fff;border-radius:10px;padding:30px;box-shadow:0 10px 30px rgba(0,0,0,0.1)">
               <div style="font-size:18px;font-weight:bold;margin-bottom:20px;border-bottom:1px solid #eee;padding-bottom:10px">系统设置</div>
               <div style="margin-bottom:20px">
                  <div style="font-weight:bold;margin-bottom:5px">终端壁纸</div>
                  <input type="file" id="xb_wallpaper_file" accept="image/*" style="width:100%">
               </div>
               <button id="btn_reset_wallpaper" style="width:100%;padding:12px;background:#ff4444;color:#fff;border:none;border-radius:8px;cursor:pointer">恢复默认壁纸</button>
            </div>
        </div>

        <div style="height:48px;background:#080808;border-top:2px solid #333;display:flex;align-items:center;justify-content:center;gap:80px;z-index:600;position:absolute;bottom:0;left:0;right:0">
           <div class="xb_nav_btn" id="nav_btn_back" style="color:#666;font-size:18px;width:60px;height:40px;display:flex;align-items:center;justify-content:center"><i class="fas fa-chevron-left"></i></div>
           <div class="xb_nav_btn" id="nav_btn_home" style="color:#ccc;font-size:20px;width:60px;height:40px;display:flex;align-items:center;justify-content:center;border:1px solid #333;border-radius:20px;background:#111"><i class="far fa-circle"></i></div>
           <div class="xb_nav_btn" style="color:#666;font-size:16px;width:60px;height:40px;display:flex;align-items:center;justify-content:center;opacity:0.5"><i class="fas fa-square"></i></div>
        </div>
        
    </div>
    
    <div id="xb_close_btn" style="position:absolute;top:-15px;right:-15px;width:36px;height:36px;background:#222;border:2px solid #555;color:#f44;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:1000;box-shadow:0 4px 10px rgba(0,0,0,0.5)">
        <i class="fas fa-power-off"></i>
    </div>
    `;

    document.body.appendChild(phoneContainer);

    // ==========================================
    // 5. 逻辑绑定与初始化
    // ==========================================

    // --- 应用图标配置 (整合了终端与状态栏功能) ---
    const apps = [
      {id:'rv', name:'房车状态', icon:'fas fa-truck', color:'#f59e0b'},
      {id:'self', name:'身体监控', icon:'fas fa-user-astronaut', color:'#d946ef'},
      {id:'pack', name:'物资背包', icon:'fas fa-box-open', color:'#2dd4bf'},
      {id:'map', name:'战术地图', icon:'fas fa-map-marked-alt', color:'#ff9800'},
      {id:'ability', name:'异能档案', icon:'fas fa-dna', color:'#ff4444'},
      {id:'implants', name:'生化义体', icon:'fas fa-microchip', color:'#00e676'},
      {id:'settings', name:'系统设置', icon:'fas fa-cog', color:'#999'},
    ];

    const appGrid = document.getElementById('xb_app_grid');
    apps.forEach(app => {
        const item = document.createElement('div');
        item.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;cursor:pointer';
        item.innerHTML = `
          <div style="width:72px;height:72px;background:rgba(20,20,20,0.8);border:1px solid ${app.color};border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:32px;color:${app.color};box-shadow:0 4px 15px rgba(0,0,0,0.4);transition:transform 0.1s">
            <i class="${app.icon}"></i>
          </div>
          <span style="font-size:13px;color:#ccc;text-shadow:0 1px 2px #000;font-weight:500">${app.name}</span>
        `;
        item.onmousedown = function(){ this.querySelector('div').style.transform='scale(0.95)'; };
        item.onmouseup = function(){ this.querySelector('div').style.transform='scale(1)'; };
        item.onclick = () => openApp(app.id);
        appGrid.appendChild(item);
    });

    // --- 页面导航逻辑 ---
    function openApp(id) {
        document.querySelectorAll('.xb_app_container').forEach(el => el.classList.remove('active'));
        const target = document.getElementById('xb_app_' + id);
        if (target) {
            target.classList.add('active');
            document.getElementById('xb_home').style.opacity = '0';
            // 打开应用时立即刷新一次数据
            updateTerminalData();
            if (id === 'map') renderMap(currentMapId);
        }
    }

    function goHome() {
        document.getElementById('xb_home').style.opacity = '1';
        document.querySelectorAll('.xb_app_container').forEach(el => el.classList.remove('active'));
        updateTerminalData(); // 回到首页也刷新
    }

    document.getElementById('nav_btn_home').onclick = goHome;
    document.getElementById('nav_btn_back').onclick = goHome;
    document.getElementById('xb_close_btn').onclick = () => { phoneContainer.style.display = 'none'; };

    // --- 异能档案渲染 (左右双栏) ---
    const listL = document.getElementById('xb_ability_list_L');
    const listR = document.getElementById('xb_ability_list_R');
    abilityData.forEach((type, index) => {
        const div = document.createElement('div');
        div.style.cssText = 'background:rgba(255,255,255,0.05);border-left:4px solid ' + type.color + ';margin-bottom:15px;padding:15px;border-radius:0 6px 6px 0';
        
        let skillsHtml = type.skills.map(s => `
            <div style="margin-top:8px;padding-left:10px;border-left:1px solid #444">
                <div style="color:${type.color};font-size:14px;font-weight:bold">▪ ${s.name}</div>
                <div style="color:#888;font-size:12px;margin-top:2px">${s.detail}</div>
            </div>
        `).join('');

        div.innerHTML = `
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
                <i class="fas ${type.icon}" style="color:${type.color};font-size:20px"></i>
                <span style="font-weight:bold;color:#eee;font-size:16px">${type.name}</span>
            </div>
            <div style="font-size:12px;color:#aaa;margin-bottom:10px;font-style:italic">${type.desc}</div>
            <div style="background:rgba(0,0,0,0.3);padding:10px;border-radius:6px">${skillsHtml}</div>
            <div style="margin-top:10px;font-size:12px;color:#f44;background:rgba(255,68,68,0.1);padding:5px"><i class="fas fa-exclamation-triangle"></i> ${type.sideEffect}</div>
        `;
        if (index % 2 === 0) listL.appendChild(div); else listR.appendChild(div);
    });

    // --- 植入物目录渲染 ---
    const impList = document.getElementById('xb_implant_list');
    implantData.forEach(c => {
        const div = document.createElement('div');
        div.innerHTML = `<div style="color:#00e676;font-size:14px;border-bottom:1px solid #00e676;padding-bottom:5px;margin:15px 0 10px;text-transform:uppercase;font-weight:bold">${c.category}</div>`;
        const gridDiv = document.createElement('div');
        gridDiv.style.cssText = 'display:grid;grid-template-columns:repeat(2, 1fr);gap:10px';
        c.items.forEach(i => {
            const itemDiv = document.createElement('div');
            itemDiv.style.cssText = 'background:#111;padding:12px;border:1px solid #333;border-radius:4px';
            itemDiv.innerHTML = `
                <div style="display:flex;justify-content:space-between;margin-bottom:4px">
                    <span style="color:#eee;font-size:14px;font-weight:bold">${i.name}</span>
                    <span style="color:#666;font-size:11px">[${i.source}]</span>
                </div>
                <div style="font-size:11px;color:#aaa;line-height:1.4">${i.effect}</div>
            `;
            gridDiv.appendChild(itemDiv);
        });
        div.appendChild(gridDiv);
        impList.appendChild(div);
    });

    // --- 地图系统 ---
    const mapMenu = document.getElementById('xb_map_menu');
    const mapInner = document.getElementById('xb_map_inner');
    let pendingDest = null;

    function renderMap(id) {
        if (!mapDatabase[id]) return;
        currentMapId = id;
        const data = mapDatabase[id];
        
        // 更新菜单高亮
        mapMenu.innerHTML = '';
        Object.keys(mapDatabase).forEach(key => {
            const item = document.createElement('div');
            item.className = 'xb_map_menu_item' + (key === id ? ' active' : '');
            item.innerText = mapDatabase[key].name;
            item.onclick = () => renderMap(key);
            mapMenu.appendChild(item);
        });

        // 更新地图背景和标记
        mapInner.style.backgroundImage = `url('${data.image}')`;
        mapInner.innerHTML = '';
        data.markers.forEach(m => {
            const el = document.createElement('div');
            el.style.cssText = `position:absolute;left:${m.x}%;top:${m.y}%;transform:translate(-50%,-100%);cursor:pointer;display:flex;flex-direction:column;align-items:center;z-index:100;transition:transform 0.2s`;
            el.innerHTML = `
               <div style="background:${m.color};padding:4px 8px;border-radius:4px;font-size:12px;color:#000;font-weight:bold;white-space:nowrap;box-shadow:0 0 10px ${m.color};border:1px solid #fff">${m.name}</div>
               <div style="width:2px;height:12px;background:${m.color}"></div>
               <div style="width:10px;height:10px;background:${m.color};border-radius:50%;border:2px solid #fff"></div>
            `;
            el.onmouseover = () => el.style.transform = 'translate(-50%,-110%) scale(1.1)';
            el.onmouseout = () => el.style.transform = 'translate(-50%,-100%) scale(1)';
            el.onclick = (e) => {
                e.stopPropagation();
                pendingDest = m.name;
                document.getElementById('xb_travel_dest').innerText = m.name;
                document.getElementById('xb_travel_confirm').style.display = 'flex';
            };
            mapInner.appendChild(el);
        });
    }

    // 地图拖拽
    const mapCon = document.getElementById('xb_map_container');
    let isDragging = false, startX, startY, initLeft, initTop;
    mapCon.onmousedown = (e) => {
        if(e.target.closest('.xb_map_marker')) return;
        isDragging = true;
        mapCon.style.cursor = 'grabbing';
        startX = e.clientX; startY = e.clientY;
        initLeft = mapInner.offsetLeft; initTop = mapInner.offsetTop;
    };
    window.addEventListener('mouseup', () => { isDragging = false; mapCon.style.cursor = 'grab'; });
    window.addEventListener('mousemove', (e) => {
        if(!isDragging) return;
        e.preventDefault();
        mapInner.style.left = (initLeft + e.clientX - startX) + 'px';
        mapInner.style.top = (initTop + e.clientY - startY) + 'px';
    });

    // 导航确认逻辑 (静音版)
    document.getElementById('btn_cancel_travel').onclick = () => {
        document.getElementById('xb_travel_confirm').style.display = 'none';
    };
    document.getElementById('btn_confirm_travel').onclick = () => {
        document.getElementById('xb_travel_confirm').style.display = 'none';
        if (pendingDest) {
            // 自动发送文本到酒馆输入框
            const textarea = document.getElementById('send_textarea');
            if (textarea) {
                textarea.value = `我驾驶房车前往了${pendingDest}。`;
                textarea.dispatchEvent(new Event('input', { bubbles: true }));
            }
            goHome();
            phoneContainer.style.display = 'none';
        }
    };

    // --- 壁纸设置 ---
    const savedWallpaper = localStorage.getItem('xb_custom_wallpaper');
    if (savedWallpaper) document.getElementById('xb_home').style.backgroundImage = `url('${savedWallpaper}')`;
    
    document.getElementById('xb_wallpaper_file').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const url = ev.target.result;
            localStorage.setItem('xb_custom_wallpaper', url);
            document.getElementById('xb_home').style.backgroundImage = `url('${url}')`;
        };
        reader.readAsDataURL(file);
    };
    
    document.getElementById('btn_reset_wallpaper').onclick = () => {
        localStorage.removeItem('xb_custom_wallpaper');
        document.getElementById('xb_home').style.backgroundImage = `url('https://images.unsplash.com/photo-1519638399535-1b036603ac77?q=80&w=1000&auto=format&fit=crop')`;
    };

    // ==========================================
    // 6. 最终启动与 MVU 挂载
    // ==========================================
    
    // 初次加载数据
    updateTerminalData();

    // 注册 MVU 监听器 (核心联动逻辑)
    if (window.eventOn && window.Mvu && window.Mvu.events) {
        console.log('[战术终端] MVU 联动已激活');
        // 监听 "变量更新结束" 事件，当 ST 处理完变量后自动刷新终端 UI
        window.eventOn(window.Mvu.events.VARIABLE_UPDATE_ENDED, () => {
            updateTerminalData();
        });
        
        // 备用：监听消息接收事件，防止变量未触发标准更新事件
        window.eventOn('chat_message_received', () => {
            setTimeout(updateTerminalData, 200);
        });
} else {
        console.warn('[战术终端] 未检测到 MVU 环境...');
    }

}; // 这里结束上面的 startTerminal 函数

// 导出酒馆需要的 "开关" 函数
export const getButtonEvent = async (room, event) => {
    // 运行主逻辑
    startTerminal(); 
};
