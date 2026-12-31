/**
 * 房间整理关卡运行时生成：随机目标、随机密铺，并用求解器保证可完成。
 */
(function (root) {
  /** 设计稿宽高，与房间图比例一致。 */
  const W = 720;
  const H = 1280;
  /** 遮挡判定收缩比例，需与页面逻辑保持一致。 */
  const HIT_PAD = 0.16;

  /** 素材原始宽高和房间内最长边。 */
  const SPRITES = {
    handbag: [186, 186, 132], thermos: [86, 182, 108], sunglasses: [199, 96, 84], raincoat: [185, 185, 120],
    backpack: [176, 199, 128], teddy: [161, 190, 116], clothes: [212, 159, 136], purple_cloth: [197, 146, 124],
    mug: [131, 126, 88], book: [207, 136, 112], remote: [130, 152, 80], pillow: [191, 169, 124],
    slippers: [193, 140, 100], plant: [142, 168, 108], snack: [176, 182, 98], bottle: [73, 172, 100],
    scarf: [201, 200, 110], newspaper: [226, 188, 116], laptop: [232, 176, 128], jeans: [212, 200, 126],
    tshirt: [211, 187, 114], socks: [188, 205, 88], blanket: [214, 197, 130], magazine: [212, 217, 110],
    vase: [160, 185, 102], photo: [178, 186, 92], candle: [131, 176, 84], charger: [181, 155, 98],
    umbrella: [122, 206, 112], keys: [184, 170, 78], cushion: [202, 179, 114], laundry: [218, 183, 136],
    cardboard: [204, 185, 136], gloves: [183, 180, 102], soccer: [163, 164, 108], banana: [177, 174, 98],
    boots: [170, 185, 114], strawhat: [214, 139, 116], cap: [185, 147, 96], sneakers: [204, 147, 114],
    pan: [204, 155, 116], tissue: [182, 167, 98], toolbox: [199, 169, 114], hammer: [156, 181, 102],
    paint: [149, 168, 98], duck: [165, 162, 96], headphones: [161, 168, 102], flashlight: [177, 146, 98],
    basketball: [167, 167, 108], dumbbell: [211, 146, 110], guitar: [194, 240, 156], violin: [186, 235, 144],
    racket: [164, 228, 138], heels: [203, 179, 102], controller: [207, 137, 106], rabbit: [155, 230, 116],
    hanger: [222, 146, 110], bucket: [166, 159, 102], broom: [168, 204, 128], yarn: [166, 158, 92],
    skateboard: [218, 168, 128], helmet: [178, 168, 102], suitcase: [206, 173, 128], yogamat: [231, 175, 124],
    plates: [197, 161, 112], bowl: [190, 153, 98], cuttingboard: [165, 200, 110], sponge: [192, 157, 88],
    dishsoap: [122, 226, 104], chopsticks: [195, 195, 102], kettle: [190, 224, 114], apron: [200, 242, 120],
    trashbag: [194, 196, 114], fork: [170, 198, 88], spoon: [169, 196, 88], potlid: [194, 160, 102],
    jamjar: [173, 184, 92], lemon: [175, 173, 80], onion: [165, 180, 84], ricecooker: [197, 190, 116]
  };

  /** 三间屋子的家具分区、杂物池和可随机抽中的任务物。 */
  const LEVEL_SPECS = [
    {
      id: 1,
      name: "客厅大扫除",
      room: "assets/tidy/room-living.jpg",
      slotCount: 7,
      goalPool: ["handbag", "thermos", "backpack", "teddy", "mug", "book", "bottle", "laptop", "vase", "laundry", "pillow", "plant"],
      goalCount: 2,
      clutter: [
        "sunglasses", "raincoat", "backpack", "teddy", "clothes", "purple_cloth", "mug", "book", "remote", "pillow",
        "slippers", "plant", "snack", "bottle", "scarf", "newspaper", "laptop", "jeans", "tshirt", "socks", "blanket",
        "magazine", "vase", "photo", "candle", "charger", "umbrella", "keys", "cushion", "laundry", "headphones",
        "tissue", "cap", "yarn", "hanger", "handbag", "thermos"
      ],
      zones: [
        { box: [236, 430, 660, 640], count: 16 },
        { box: [120, 620, 470, 800], count: 12 },
        { box: [100, 500, 250, 620], count: 4 },
        { box: [580, 560, 710, 720], count: 3 },
        { box: [10, 680, 230, 1040], count: 14 },
        { box: [20, 820, 700, 1240], count: 28 },
        { box: [460, 700, 710, 1080], count: 12 },
        { box: [180, 760, 520, 980], count: 10 }
      ],
      piles: [18, 10]
    },
    {
      id: 2,
      name: "储物间归位",
      room: "assets/tidy/room-storage.jpg",
      slotCount: 7,
      goalPool: ["cardboard", "gloves", "soccer", "basketball", "guitar", "suitcase", "helmet", "rabbit", "toolbox", "boots", "sneakers", "racket"],
      goalCount: 2,
      clutter: [
        "soccer", "banana", "boots", "strawhat", "cap", "sneakers", "pan", "tissue", "toolbox", "hammer", "paint",
        "duck", "headphones", "flashlight", "basketball", "dumbbell", "guitar", "violin", "racket", "heels",
        "controller", "rabbit", "hanger", "bucket", "broom", "yarn", "skateboard", "helmet", "suitcase", "yogamat",
        "cardboard", "gloves", "bottle", "snack", "newspaper", "laundry", "umbrella", "backpack", "teddy", "magazine"
      ],
      zones: [
        { box: [276, 148, 470, 250], count: 4 },
        { box: [276, 268, 470, 380], count: 4 },
        { box: [276, 388, 470, 500], count: 4 },
        { box: [486, 148, 705, 250], count: 4 },
        { box: [486, 268, 705, 380], count: 4 },
        { box: [486, 388, 705, 510], count: 4 },
        { box: [190, 500, 650, 680], count: 12 },
        { box: [10, 620, 200, 780], count: 6 },
        { box: [16, 740, 704, 1240], count: 32 },
        { box: [20, 860, 360, 1180], count: 10 }
      ],
      piles: [18, 10]
    },
    {
      id: 3,
      name: "厨房收拾",
      room: "assets/tidy/room-kitchen.jpg",
      slotCount: 7,
      goalPool: ["plates", "kettle", "dishsoap", "pan", "mug", "bowl", "ricecooker", "apron", "bottle", "jamjar", "potlid", "cuttingboard"],
      goalCount: 3,
      clutter: [
        "bowl", "cuttingboard", "sponge", "chopsticks", "apron", "trashbag", "fork", "spoon", "potlid", "jamjar",
        "lemon", "onion", "ricecooker", "mug", "pan", "bottle", "tissue", "banana", "snack", "plates", "kettle",
        "dishsoap", "bucket", "newspaper", "plant", "candle"
      ],
      zones: [
        { box: [12, 430, 210, 545], count: 5 },
        { box: [150, 430, 340, 550], count: 5 },
        { box: [300, 430, 510, 550], count: 5 },
        { box: [430, 450, 640, 565], count: 5 },
        { box: [590, 450, 712, 565], count: 5 },
        { box: [16, 610, 250, 800], count: 9 },
        { box: [230, 610, 500, 800], count: 10 },
        { box: [480, 620, 704, 840], count: 9 },
        { box: [16, 790, 250, 1000], count: 9 },
        { box: [230, 790, 500, 1000], count: 11 },
        { box: [480, 820, 704, 1040], count: 9 },
        { box: [16, 990, 250, 1230], count: 9 },
        { box: [230, 990, 500, 1230], count: 11 },
        { box: [480, 1020, 704, 1230], count: 9 }
      ],
      piles: [16, 10]
    }
  ];

  /** 可复现或真随机的整数发生器。 */
  function createRng(seed) {
    if (seed == null) return Math.random;
    let state = seed >>> 0;
    return function rand() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** 从数组里随机取一项。 */
  function pick(list, rng) {
    return list[Math.floor(rng() * list.length)];
  }

  /** 洗牌后取前 n 项。 */
  function sample(list, count, rng) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count);
  }

  /** 按素材比例计算摆放宽高。 */
  function spriteSize(category) {
    const [sw, sh, longest] = SPRITES[category] || [100, 100, 110];
    if (sw >= sh) return [longest, Math.max(44, Math.round(longest * sh / sw))];
    return [Math.max(44, Math.round(longest * sw / sh)), longest];
  }

  /** 收缩后的矩形重叠。 */
  function overlaps(a, b) {
    const ax1 = a.x + a.width * HIT_PAD;
    const ay1 = a.y + a.height * HIT_PAD;
    const ax2 = a.x + a.width * (1 - HIT_PAD);
    const ay2 = a.y + a.height * (1 - HIT_PAD);
    const bx1 = b.x + b.width * HIT_PAD;
    const by1 = b.y + b.height * HIT_PAD;
    const bx2 = b.x + b.width * (1 - HIT_PAD);
    const by2 = b.y + b.height * (1 - HIT_PAD);
    return ax1 < bx2 && ax2 > bx1 && ay1 < by2 && ay2 > by1;
  }

  /** 没有更高层物品压住时才能拿。 */
  function isPickable(item, items) {
    return !items.some(other => other.id !== item.id && other.zIndex > item.zIndex && overlaps(item, other));
  }

  /** 追加一件带旋转的物品。 */
  function addItem(category, x, y, layer, rng, items) {
    const [width, height] = spriteSize(category);
    items.push({
      id: category + (items.length + 1),
      category,
      image: category,
      x: Math.max(6, Math.min(W - width - 6, Math.round(x))),
      y: Math.max(118, Math.min(H - height - 10, Math.round(y))),
      width,
      height,
      zIndex: 0,
      rot: Math.round((rng() * 36 - 18) * 10) / 10,
      layer
    });
  }

  /** 在家具分区里密铺杂物。 */
  function fillZone(zone, count, pool, layer, rng, items, avoid) {
    const [x0, y0, x1, y1] = zone;
    const choices = pool.filter(cat => !avoid.has(cat));
    for (let i = 0; i < count; i++) {
      const category = pick(choices, rng);
      const [width, height] = spriteSize(category);
      const x = x0 + rng() * Math.max(1, x1 - x0 - width);
      const y = y0 + rng() * Math.max(1, y1 - y0 - height);
      addItem(category, x, y, layer, rng, items);
    }
  }

  /** 把物件叠到已有杂物上。 */
  function pileOn(baseItems, count, pool, layer, rng, items, avoid) {
    const choices = pool.filter(cat => !avoid.has(cat));
    if (!baseItems.length || !choices.length) return;
    for (let i = 0; i < count; i++) {
      const base = pick(baseItems, rng);
      addItem(pick(choices, rng), base.x + rng() * 56 - 28, base.y + rng() * 40 - 22, layer, rng, items);
    }
  }

  /** 按层和纵向位置压实层级。 */
  function assignZ(items) {
    items.sort((a, b) => a.layer - b.layer || (a.y + a.height) - (b.y + b.height) || a.x - b.x);
    items.forEach((item, index) => {
      item.zIndex = index + 1;
      delete item.layer;
    });
  }

  /** 把一半任务物压到附近杂物下面。 */
  function buryGoals(items, goals, rng) {
    const goalCats = new Set(goals.map(goal => goal.category));
    const goalItems = items.filter(item => goalCats.has(item.category));
    const clutter = items.filter(item => !goalCats.has(item.category));
    const buried = sample(goalItems, Math.max(1, Math.floor(goalItems.length / 2)), rng);
    buried.forEach(goal => {
      const goalCy = goal.y + goal.height / 2;
      const nearby = clutter.filter(cover => Math.abs((cover.y + cover.height / 2) - goalCy) < 160);
      const cover = pick(nearby.length ? nearby : clutter, rng);
      cover.x = Math.max(6, Math.min(W - cover.width - 6, goal.x + Math.round(rng() * 40 - 20)));
      cover.y = Math.max(118, Math.min(H - cover.height - 10, goal.y + Math.round(rng() * 32 - 16)));
      cover.zIndex = Math.max(...items.map(item => item.zIndex)) + 1;
      items.sort((a, b) => a.zIndex - b.zIndex);
      items.forEach((item, index) => { item.zIndex = index + 1; });
    });
  }

  /** 贪心验证：先收任务，再挪开挡路杂物，必要时放回暂存物。 */
  function solveLevel(level) {
    const items = level.items.map(item => ({ ...item, inScene: true }));
    const goals = Object.fromEntries(level.goals.map(goal => [goal.category, goal.need]));
    const collected = Object.fromEntries(Object.keys(goals).map(key => [key, 0]));
    const slots = [];
    const slotCount = level.slotCount;
    const scene = () => items.filter(item => item.inScene);
    const needed = cat => goals[cat] != null && collected[cat] < goals[cat];
    const complete = () => Object.keys(goals).every(key => collected[key] >= goals[key]);
    const pickableNow = () => {
      const live = scene();
      return live.filter(item => isPickable(item, live));
    };

    for (let step = 0; step < 900; step++) {
      if (complete()) return true;
      const picks = pickableNow();
      const goalPick = picks.find(item => needed(item.category));
      if (goalPick) {
        goalPick.inScene = false;
        collected[goalPick.category] += 1;
        continue;
      }
      const remainGoals = scene().filter(item => needed(item.category));
      const blockers = picks.filter(item => remainGoals.some(goal => overlaps(item, goal)));
      const choice = blockers[0] || picks[0];
      if (choice && slots.length < slotCount) {
        choice.inScene = false;
        slots.push(choice);
        continue;
      }
      let returned = false;
      for (let idx = 0; idx < slots.length; idx++) {
        const slotted = slots[idx];
        slots.splice(idx, 1);
        slotted.inScene = true;
        const live = scene();
        const nextPicks = live.filter(item => isPickable(item, live));
        if (nextPicks.some(item => needed(item.category)) || (nextPicks.length && slots.length < slotCount)) {
          returned = true;
          break;
        }
        slotted.inScene = false;
        slots.splice(idx, 0, slotted);
      }
      if (!returned) return false;
    }
    return complete();
  }

  /** 随机抽出本关任务，件数与场上件数一致。 */
  function rollGoals(spec, rng) {
    return sample(spec.goalPool, spec.goalCount, rng).map(category => ({
      category,
      need: 3 + Math.floor(rng() * 3),
      label: category
    }));
  }

  /** 按当前任务生成一版杂乱房间。 */
  function buildItems(spec, goals, rng) {
    const items = [];
    const avoid = new Set(goals.map(goal => goal.category));
    goals.forEach(goal => {
      for (let i = 0; i < goal.need; i++) {
        const zone = pick(spec.zones, rng).box;
        const [width, height] = spriteSize(goal.category);
        addItem(
          goal.category,
          zone[0] + rng() * Math.max(1, zone[2] - zone[0] - width),
          zone[1] + rng() * Math.max(1, zone[3] - zone[1] - height),
          1,
          rng,
          items
        );
      }
    });
    spec.zones.forEach(zone => fillZone(zone.box, zone.count, spec.clutter, 0, rng, items, avoid));
    pileOn(items.slice(), spec.piles[0], spec.clutter, 2, rng, items, avoid);
    pileOn(items.slice(), spec.piles[1], spec.clutter, 3, rng, items, avoid);
    assignZ(items);
    buryGoals(items, goals, rng);
    return items;
  }

  /**
   * 生成一关可完成的随机关卡。
   * @param {number} levelIndex 关卡下标
   * @param {number=} seed 可选种子，便于复现
   */
  function createLevel(levelIndex, seed) {
    const spec = LEVEL_SPECS[levelIndex % LEVEL_SPECS.length];
    const baseSeed = seed == null ? null : seed;
    for (let attempt = 0; attempt < 36; attempt++) {
      const rng = createRng(baseSeed == null ? null : baseSeed + attempt * 17);
      const goals = rollGoals(spec, rng);
      const items = buildItems(spec, goals, rng);
      const level = {
        id: spec.id,
        name: spec.name,
        room: spec.room,
        slotCount: spec.slotCount,
        goals,
        items
      };
      if (solveLevel(level)) return level;
    }
    throw new Error(spec.name + " 随机生成失败");
  }

  root.TidyGen = {
    designWidth: W,
    designHeight: H,
    hitPad: HIT_PAD,
    levelCount: LEVEL_SPECS.length,
    createLevel,
    solveLevel
  };
})(typeof window !== "undefined" ? window : globalThis);
