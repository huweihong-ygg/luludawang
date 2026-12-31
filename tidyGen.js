/**
 * 房间整理关卡运行时生成：按分类收纳，顶部只开放前两个收纳盒，并用求解器保证可完成。
 */
(function (root) {
  /** 设计稿宽高，与房间图比例一致。 */
  const W = 720;
  const H = 1280;
  /** 遮挡判定收缩比例，需与页面逻辑保持一致。 */
  const HIT_PAD = 0.16;
  /** 顶部同时开放的收纳盒数量。 */
  const ACTIVE_BOX_COUNT = 2;
  /** 单个分类最少件数。 */
  const MIN_COPIES = 4;
  /** 单个分类开局随机件数上限，随后再按房间密度补齐。 */
  const BASE_COPIES = 7;
  /** 同类物品可用的色相偏移，用来做出不同颜色。 */
  const HUES = [-48, -24, 0, 28, 56, 92];
  /** 相对分区件数的密度倍率，用来把房间铺得更满、更乱。 */
  const DENSITY = 1.45;
  /** 摆放时允许溢出分区的像素，让物品互相压住、看起来更乱。 */
  const ZONE_SPILL = 18;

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

  /** 三间屋子的收纳分类、家具分区。每类可包含不同物件。 */
  const LEVEL_SPECS = [
    {
      id: 1,
      name: "客厅大扫除",
      room: "assets/tidy/room-living.jpg",
      slotCount: 7,
      groupCount: 6,
      groups: [
        { id: "hats", label: "帽子", members: ["cap", "strawhat"] },
        { id: "clothes", label: "衣物", members: ["clothes", "purple_cloth", "jeans", "tshirt", "socks", "scarf", "raincoat"] },
        { id: "bags", label: "包袋", members: ["handbag", "backpack", "laundry"] },
        { id: "cups", label: "杯壶", members: ["mug", "thermos", "bottle"] },
        { id: "reading", label: "读物", members: ["book", "newspaper", "magazine"] },
        { id: "soft", label: "软装", members: ["pillow", "cushion", "blanket"] },
        { id: "decor", label: "摆件", members: ["plant", "vase", "photo", "candle"] },
        { id: "digital", label: "电器", members: ["remote", "laptop", "charger", "headphones"] },
        { id: "carry", label: "随身物", members: ["sunglasses", "keys", "umbrella", "tissue", "slippers", "snack"] }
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
      ]
    },
    {
      id: 2,
      name: "储物间归位",
      room: "assets/tidy/room-storage.jpg",
      slotCount: 7,
      groupCount: 6,
      groups: [
        { id: "hats", label: "帽子", members: ["strawhat", "cap", "helmet"] },
        { id: "shoes", label: "鞋子", members: ["boots", "sneakers", "heels"] },
        { id: "balls", label: "球类", members: ["soccer", "basketball"] },
        { id: "music", label: "乐器", members: ["guitar", "violin"] },
        { id: "sport", label: "运动", members: ["racket", "dumbbell", "yogamat", "skateboard"] },
        { id: "tools", label: "工具", members: ["toolbox", "hammer", "paint", "flashlight"] },
        { id: "toys", label: "玩具", members: ["duck", "rabbit", "controller", "teddy"] },
        { id: "boxes", label: "箱包", members: ["cardboard", "suitcase", "backpack", "laundry"] },
        { id: "clean", label: "清洁", members: ["bucket", "broom", "gloves", "tissue"] }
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
      ]
    },
    {
      id: 3,
      name: "厨房收拾",
      room: "assets/tidy/room-kitchen.jpg",
      slotCount: 7,
      groupCount: 6,
      groups: [
        { id: "tableware", label: "餐具", members: ["plates", "bowl", "fork", "spoon", "chopsticks"] },
        { id: "cookware", label: "锅具", members: ["pan", "potlid", "kettle", "ricecooker"] },
        { id: "produce", label: "蔬果", members: ["lemon", "onion", "banana"] },
        { id: "clean", label: "清洁", members: ["sponge", "dishsoap", "trashbag", "bucket", "tissue"] },
        { id: "kitchenware", label: "厨具", members: ["cuttingboard", "apron", "jamjar", "mug"] },
        { id: "drink", label: "饮品", members: ["bottle", "snack", "mug"] },
        { id: "misc", label: "杂物", members: ["newspaper", "plant", "candle"] }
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
      ]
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

  /** 按素材比例计算摆放宽高，并在一定范围内随机放大或缩小。 */
  function spriteSize(image, rng) {
    const [sw, sh, base] = SPRITES[image] || [100, 100, 110];
    const scale = 0.72 + (rng ? rng() : 0.5) * 0.56;
    const longest = Math.max(52, Math.round(base * scale));
    if (sw >= sh) return [longest, Math.max(40, Math.round(longest * sh / sw))];
    return [Math.max(40, Math.round(longest * sw / sh)), longest];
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

  /** 追加一件带旋转、随机尺寸和颜色的物品。 */
  function addItem(entry, x, y, layer, rng, items, size) {
    const [width, height] = size || spriteSize(entry.image, rng);
    items.push({
      id: entry.image + (items.length + 1),
      category: entry.category,
      image: entry.image,
      hue: entry.hue || 0,
      x: Math.max(6, Math.min(W - width - 6, Math.round(x))),
      y: Math.max(118, Math.min(H - height - 10, Math.round(y))),
      width,
      height,
      zIndex: 0,
      rot: Math.round((rng() * 72 - 36) * 10) / 10,
      layer
    });
  }

  /** 按层和纵向位置压实层级。 */
  function assignZ(items) {
    items.sort((a, b) => a.layer - b.layer || (a.y + a.height) - (b.y + b.height) || a.x - b.x);
    items.forEach((item, index) => {
      item.zIndex = index + 1;
      delete item.layer;
    });
  }

  /** 随机挪动一批物品并加大旋转，避免分区摆得太整齐。 */
  function scatterItems(items, rng) {
    sample(items, Math.max(8, Math.floor(items.length * 0.32)), rng).forEach(item => {
      item.x = Math.max(6, Math.min(W - item.width - 6, item.x + Math.round(rng() * 32 - 16)));
      item.y = Math.max(118, Math.min(H - item.height - 10, item.y + Math.round(rng() * 24 - 12)));
      item.rot = Math.round((item.rot + rng() * 18 - 9) * 10) / 10;
    });
  }

  /** 把一件物品提到最上层，便于解开被压住的分类。 */
  function liftItem(items, target) {
    target.zIndex = Math.max(...items.map(item => item.zIndex)) + 1;
    items.sort((a, b) => a.zIndex - b.zIndex);
    items.forEach((item, index) => { item.zIndex = index + 1; });
  }

  /** 开局至少露出几件当前可收分类，避免一开始完全点不到目标。 */
  function exposeOpening(items, goals) {
    const opening = new Set(goals.slice(0, ACTIVE_BOX_COUNT).map(goal => goal.category));
    let guard = 0;
    while (guard < 6) {
      const pickable = items.filter(item => isPickable(item, items) && opening.has(item.category));
      if (pickable.length >= 5) return;
      const target = items.find(item => opening.has(item.category) && !isPickable(item, items));
      if (!target) return;
      liftItem(items, target);
      guard += 1;
    }
  }

  /** 求解失败时，一次抬起一批被压住的物品，再验证本关能否完成。 */
  function repairLevel(level, rng) {
    if (solveLevel(level)) return true;
    for (let wave = 0; wave < 3; wave++) {
      /** 当前仍被压住、暂时拿不到的物品。 */
      const buried = level.items.filter(item => !isPickable(item, level.items));
      if (!buried.length) return false;
      /** 被压住且仍属于本关收纳目标的物品，优先抬起。 */
      const covering = buried.filter(item => level.goals.some(goal => goal.category === item.category));
      /** 本轮实际抽取抬起的候选池。 */
      const pool = covering.length ? covering : buried;
      sample(pool, Math.min(pool.length, 4 + wave * 2), rng).forEach(item => liftItem(level.items, item));
      exposeOpening(level.items, level.goals);
      if (solveLevel(level)) return true;
    }
    return false;
  }

  /** 随机抽出本关收纳分类，并为每类分配收集数量。 */
  function rollGroups(spec, rng) {
    const groups = sample(spec.groups, Math.min(spec.groupCount, spec.groups.length), rng);
    const goals = groups.map(group => ({
      category: group.id,
      label: group.label,
      members: group.members.slice(),
      need: MIN_COPIES + Math.floor(rng() * (BASE_COPIES - MIN_COPIES + 1))
    }));
    const target = Math.round(spec.zones.reduce((sum, zone) => sum + zone.count, 0) * DENSITY);
    let total = goals.reduce((sum, goal) => sum + goal.need, 0);
    while (total < target) {
      pick(goals, rng).need += 1;
      total += 1;
    }
    return goals;
  }

  /** 按分类数量生成待摆放物品，同类里混入不同物件和颜色。后出现的分类先入袋，方便压在下层。 */
  function bagFromGoals(goals, rng) {
    const waves = [];
    for (let i = 0; i < goals.length; i += ACTIVE_BOX_COUNT) {
      waves.push(goals.slice(i, i + ACTIVE_BOX_COUNT));
    }
    const bag = [];
    for (let w = waves.length - 1; w >= 0; w--) {
      const waveBag = [];
      waves[w].forEach(goal => {
        for (let i = 0; i < goal.need; i++) {
          waveBag.push({
            category: goal.category,
            image: pick(goal.members, rng),
            hue: pick(HUES, rng)
          });
        }
      });
      bag.push(...sample(waveBag, waveBag.length, rng));
    }
    return bag;
  }

  /** 按家具分区权重把物品袋铺进房间。 */
  function buildItems(spec, bag, rng) {
    const items = [];
    const totalWeight = spec.zones.reduce((sum, zone) => sum + zone.count, 0);
    bag.forEach((entry, index) => {
      let ticket = rng() * totalWeight;
      let box = spec.zones[0].box;
      for (const zone of spec.zones) {
        ticket -= zone.count;
        if (ticket <= 0) {
          box = zone.box;
          break;
        }
      }
      const size = spriteSize(entry.image, rng);
      const layer = index < bag.length * 0.42 ? 0 : index < bag.length * 0.74 ? 2 : 3;
      /** 分区外扩后的摆放起点，让物品更容易互相压住。 */
      const left = box[0] - ZONE_SPILL;
      const top = box[1] - ZONE_SPILL;
      /** 外扩后可随机落点的宽高范围。 */
      const spanX = Math.max(1, box[2] - box[0] + ZONE_SPILL * 2 - size[0]);
      const spanY = Math.max(1, box[3] - box[1] + ZONE_SPILL * 2 - size[1]);
      addItem(
        entry,
        left + rng() * spanX,
        top + rng() * spanY,
        layer,
        rng,
        items,
        size
      );
    });
    scatterItems(items, rng);
    assignZ(items);
    return items;
  }

  /** 当前仍未收满、且排在最前的两个分类。 */
  function activeGoals(goals, collected) {
    return goals.filter(goal => (collected[goal.category] || 0) < goal.need).slice(0, ACTIVE_BOX_COUNT);
  }

  /** 把暂存栏里已开放分类的物品自动收进对应收纳盒。 */
  function absorbSlots(slots, items, goals, collected) {
    let moved = true;
    while (moved) {
      moved = false;
      const open = new Set(activeGoals(goals, collected).map(goal => goal.category));
      for (let i = 0; i < slots.length; i++) {
        const item = items.find(entry => entry.id === slots[i]);
        if (item && open.has(item.category)) {
          slots.splice(i, 1);
          collected[item.category] = (collected[item.category] || 0) + 1;
          moved = true;
          break;
        }
      }
    }
  }

  /** 一件可拿物品对当前待收分类的揭开价值，含直接压住和压住下层遮挡物。 */
  function coverScore(item, remainGoals, live) {
    const direct = remainGoals.filter(goal => overlaps(item, goal)).length;
    const under = live.filter(other => other.id !== item.id && other.zIndex < item.zIndex && overlaps(item, other));
    const chain = under.filter(other => remainGoals.some(goal => goal.id === other.id)).length;
    return direct * 12 + chain * 4 + under.length;
  }

  /** 当前局面指纹，用来避免暂存栏反复放回造成死循环。 */
  function stateKey(items, slots, collected) {
    const live = items.filter(item => item.inScene).map(item => item.id).join(",");
    const bag = Object.keys(collected).sort().map(key => key + collected[key]).join(",");
    return live + "|" + slots.join(",") + "|" + bag;
  }

  /** 贪心验证：只收当前开放分类，其余进暂存栏，收满一类后再开放下一类。 */
  function solveLevel(level) {
    const items = level.items.map(item => ({ ...item, inScene: true }));
    const goals = level.goals;
    const collected = Object.fromEntries(goals.map(goal => [goal.category, 0]));
    const slots = [];
    const slotCount = level.slotCount;
    const seen = new Set();
    const scene = () => items.filter(item => item.inScene);
    const needed = cat => activeGoals(goals, collected).some(goal => goal.category === cat);
    const complete = () => goals.every(goal => collected[goal.category] >= goal.need);
    const pickableNow = () => {
      const live = scene();
      return live.filter(item => isPickable(item, live));
    };

    for (let step = 0; step < 900; step++) {
      absorbSlots(slots, items, goals, collected);
      if (complete()) return true;
      const key = stateKey(items, slots, collected);
      if (seen.has(key)) return false;
      seen.add(key);
      const picks = pickableNow();
      const goalPick = picks.find(item => needed(item.category));
      if (goalPick) {
        goalPick.inScene = false;
        collected[goalPick.category] += 1;
        absorbSlots(slots, items, goals, collected);
        continue;
      }
      const live = scene();
      const remainGoals = live.filter(item => needed(item.category));
      if (picks.length && slots.length < slotCount) {
        const ranked = picks.slice().sort((a, b) => coverScore(b, remainGoals, live) - coverScore(a, remainGoals, live));
        ranked[0].inScene = false;
        slots.push(ranked[0].id);
        continue;
      }
      let returned = false;
      const tryReturn = onlyExpose => {
        for (let idx = 0; idx < slots.length; idx++) {
          const slottedId = slots[idx];
          const slotted = items.find(item => item.id === slottedId);
          slots.splice(idx, 1);
          slotted.inScene = true;
          const exposed = pickableNow().some(item => needed(item.category));
          if (exposed || !onlyExpose) {
            returned = true;
            return;
          }
          slotted.inScene = false;
          slots.splice(idx, 0, slottedId);
        }
      };
      tryReturn(true);
      if (!returned) tryReturn(false);
      if (!returned) return false;
    }
    absorbSlots(slots, items, goals, collected);
    return complete();
  }

  /**
   * 生成一关可完成的随机关卡。
   * @param {number} levelIndex 关卡下标
   * @param {number=} seed 可选种子，便于复现
   */
  function createLevel(levelIndex, seed) {
    const spec = LEVEL_SPECS[levelIndex % LEVEL_SPECS.length];
    const baseSeed = seed == null ? null : seed;
    for (let attempt = 0; attempt < 14; attempt++) {
      const rng = createRng(baseSeed == null ? null : baseSeed + attempt * 17);
      const goals = rollGroups(spec, rng);
      const items = buildItems(spec, bagFromGoals(goals, rng), rng);
      exposeOpening(items, goals);
      const level = {
        id: spec.id,
        name: spec.name,
        room: spec.room,
        slotCount: spec.slotCount,
        activeBoxCount: ACTIVE_BOX_COUNT,
        total: items.length,
        goals: goals.map(goal => ({
          category: goal.category,
          label: goal.label,
          need: goal.need
        })),
        items
      };
      const matched = level.goals.every(goal => items.filter(item => item.category === goal.category).length === goal.need);
      if (matched && repairLevel(level, rng)) return level;
    }
    throw new Error(spec.name + " 随机生成失败");
  }

  root.TidyGen = {
    designWidth: W,
    designHeight: H,
    hitPad: HIT_PAD,
    activeBoxCount: ACTIVE_BOX_COUNT,
    levelCount: LEVEL_SPECS.length,
    createLevel,
    solveLevel
  };
})(typeof window !== "undefined" ? window : globalThis);
