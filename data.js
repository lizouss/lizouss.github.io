/* =====================================================================
 *  个人主页内容配置文件 —— 日常维护只需要改这一个文件
 * ---------------------------------------------------------------------
 *  • 所有文字都可以直接写 HTML(例如 <a href="...">链接</a>、<b>加粗</b>)
 *  • 图片放在 assets/ 目录下,这里写相对路径,如 "assets/pubs/caper.png"
 *  • 不需要的字段可以删除或留空 "",对应的模块/按钮会自动隐藏
 *  • 想隐藏整个板块:把对应数组设为空 [] 即可(导航也会自动隐藏)
 *  • 图标:icon 字段使用 Font Awesome (https://fontawesome.com/icons)
 *    或 Academicons (https://jpswalsh.github.io/academicons/) 的类名
 *  • 页底地球的照片目前是随机示例图,换成自己的照片即可
 * ===================================================================== */

window.SITE = {
  /* ---------------- 基本信息 ---------------- */
  profile: {
    name: "Zou Li",
    nameAlt: "李邹",
    avatar: "",                       // 当前设计首屏用 Fig. 1 代替照片,暂未使用
    role: "Ph.D. Student",
    affiliation: "National University of Defense Technology",
    affiliationUrl: "https://www.nudt.edu.cn/",
    location: "Hangzhou, China",
    email: "lizou@nudt.edu.cn",
    cv: "",                           // 简历 PDF 路径,如 "assets/cv.pdf";留空时 CV 按钮显示为 “coming soon” 灰色状态
    updated: "2026-12",

    // Hero 大标语:打开页面时会像大模型输出一样逐 token “流式生成”
    tagline: "I study trustworthy language models, from mixture-of-experts to societies of agents.",

    // “现在在做什么”状态条(带呼吸灯),留空则隐藏
    now: "Research Intern at Alibaba Tongyi Lab (Token Foundry), post-training foundation models for release",

    // 个人简介,每个字符串是一段
    bio: [
      `I am a Ph.D. student at the College of Systems Engineering,
       <a href="https://www.nudt.edu.cn/">National University of Defense Technology</a>,
       advised by Prof. <a href="https://xiangz-nudt.github.io/">Xiang Zhao (赵翔)</a> in the Big Data and Decision Lab.
       My Ph.D. work asks whether LLM-based social simulators flatten or caricature human behavior,
       and how to ground them in people's behavioral habits across events.
       Since October 2026 I have been a research intern at Alibaba Tongyi Lab (Token Foundry).`,
    ],

    // 研究兴趣:同时会成为首页 3D “嵌入空间”里每一簇粒子的标签(建议 3~6 个,越短越好看)
    interests: [
      "Mixture-of-Experts",
      "Misinformation Detection",
      "LLM Safety",
      "Multi-Agent Simulation",
      "Model Evaluation",
    ],

    // 社交/学术链接(按顺序显示);icon 为图标类名
    links: [
      { label: "Google Scholar", icon: "ai ai-google-scholar", url: "https://scholar.google.com/citations?user=Z3MQJ6AAAAAJ&hl=en" },
      { label: "GitHub",         icon: "fa-brands fa-github",  url: "https://github.com/lizouss" },
      { label: "ORCID",          icon: "ai ai-orcid",          url: "https://orcid.org/0009-0007-4834-1428" },
      { label: "DBLP",           icon: "ai ai-dblp",           url: "https://dblp.org/pid/76/6408.html" },
      // 需要时取消注释并填写:
      // { label: "OpenReview",  icon: "ai ai-openreview",       url: "https://openreview.net/profile?id=..." },
    ],
  },

  /* ---------------- 新闻动态(最新的放最上面) ---------------- */
  newsVisible: 6, // 默认展示条数,其余折叠在“Show all”里
  news: [
    { date: "2026-12", text: `<b>CAPER</b>, our work on claim-preserving attacks against fake-news detectors, is accepted to <b>AAAI 2027</b>.` },
    { date: "2026-10", text: `Joined <b>Alibaba Tongyi Lab (Token Foundry)</b> in Hangzhou as a research intern, working on post-training and RL for foundation model releases.` },
    { date: "2026-03", text: `Started my Ph.D. at NUDT through the early-entry track, advised by Prof. Xiang Zhao.` },
    { date: "2026-01", text: `My proposal on social media monitoring with modality-interactive mixture-of-experts was funded by the
       <a href="https://hunan.gov.cn/zqt/zcsd/202601/t20260106_33887354.html">Hunan Provincial Natural Science Foundation</a> (Youth Student Program), with me as PI.` },
    { date: "2026-01", text: `<b>SSMoE</b>, few-shot harmful meme detection with self-adaptive mixture-of-experts, is accepted to <b>Information Fusion</b>.` },
    { date: "2025-11", text: `<b>Perturb and Restore</b> (co-first author), on category revocation in federated unlearning, is accepted to <b>Information Fusion</b>.` },
    { date: "2024-09", text: `Started my master's at NUDT.` },
    { date: "2024-08", text: `Our paper on instruction-tuning LLMs for multimodal relation extraction received the <b>Outstanding Student Paper Award</b> at WISA 2024.` },
    { date: "2024-06", text: `Graduated from Lanzhou University with a B.Eng. in Artificial Intelligence.` },
  ],

  /* ---------------- 论文 ----------------
   * authors 中与 me 匹配的名字会被自动加粗;名字后加 * 表示共同一作
   * selected: true 的论文会出现在 “Selected” 标签下
   * image 是列表里的缩略图,figure 是点击放大后的大图;都留空时自动生成一张小散点图
   *   用 python3 tools/process_photos.py --pub 原图 名字 一键生成(见 README)
   * links 可用键:paper / arxiv / code / project / video / slides / poster / openreview(其他键名也会原样显示)
   * bibtex 填写后会出现 “Copy BibTeX” 按钮
   */
  me: "Zou Li",
  publications: [
    {
      title: "CAPER: Claim-Preserving Attacks on Fake-News Detection",
      authors: ["Zou Li", "Hao Guo", "Jinzhi Liao", "Xiang Zhao"],
      venue: "AAAI Conference on Artificial Intelligence",
      venueShort: "AAAI 2027",
      year: 2027,
      selected: true,
      tags: ["LLM", "Misinformation"],
      image: "assets/pubs/thumb/caper.jpg",
      figure: "assets/pubs/caper.jpg",
      tldr: "Attacks on fake-news detectors often succeed by dropping the lies. CAPER keeps them and still evades detection: 0.83 attack success with 92% of fabricated claims preserved.",
      links: { openreview: "", arxiv: "", code: "" }, // 发表后填链接,空的会自动隐藏
    },
    {
      title: "Few-Shot Harmful Meme Detection via Self-Adaption Mixture-of-Experts",
      authors: ["Zou Li", "Jinzhi Liao", "Jiting Li", "Ji Wang", "Xiang Zhao"],
      venue: "Information Fusion, vol. 130, 104122",
      venueShort: "Information Fusion 2026",
      year: 2026,
      selected: true,
      tags: ["MoE", "Multimodal", "Misinformation"],
      image: "assets/pubs/thumb/ssmoe.jpg",
      figure: "assets/pubs/ssmoe.jpg",
      tldr: "SSMoE specializes experts through semantic clustering and cluster-conditioned routing, reaching state of the art on three harmful-meme benchmarks.",
      links: { paper: "https://doi.org/10.1016/j.inffus.2026.104122" },
      bibtex: `@article{LI2026104122,
  title   = {Few-shot harmful meme detection via self-adaption mixture-of-experts},
  author  = {Zou Li and Jinzhi Liao and Jiting Li and Ji Wang and Xiang Zhao},
  journal = {Information Fusion},
  volume  = {130},
  pages   = {104122},
  year    = {2026},
  doi     = {10.1016/j.inffus.2026.104122}
}`,
    },
    {
      title: "Perturb and Restore: Efficient Category Revocation in Federated Unlearning",
      authors: ["Ning Pang*", "Zou Li*", "Pengcheng Wan", "Hongchao Wu", "Yuchen Bing", "Xiang Zhao"],
      venue: "Information Fusion, vol. 128, 103994",
      venueShort: "Information Fusion 2026",
      year: 2026,
      selected: true,
      tags: ["Federated Learning"],
      image: "assets/pubs/thumb/par.jpg",
      figure: "assets/pubs/par.jpg",
      tldr: "Forget a whole category in federated learning by perturbing it with counter-samples, then restoring the rest. 10–20× faster than retraining.",
      links: { paper: "https://doi.org/10.1016/j.inffus.2025.103994", code: "https://github.com/lizouss/PAR" },
      bibtex: `@article{PANG2026103994,
  title   = {Perturb and restore: Efficient category revocation in federated unlearning},
  author  = {Ning Pang and Zou Li and Pengcheng Wan and Hongchao Wu and Yuchen Bing and Xiang Zhao},
  journal = {Information Fusion},
  volume  = {128},
  pages   = {103994},
  year    = {2026},
  doi     = {10.1016/j.inffus.2025.103994}
}`,
    },
    {
      title: "Instruction Tuning Large Language Models for Multimodal Relation Extraction Using LoRA",
      authors: ["Zou Li", "Ning Pang", "Xiang Zhao"],
      venue: "International Conference on Web Information Systems and Applications (WISA), LNCS 14883, pp. 364–376",
      venueShort: "WISA 2024",
      year: 2024,
      selected: true,
      award: "Outstanding Student Paper Award",
      tags: ["LLM", "Multimodal"],
      image: "assets/pubs/thumb/itmre.jpg",
      figure: "assets/pubs/itmre.jpg",
      tldr: "A two-stage multiple-choice template turns relation extraction into entity typing plus relation reasoning, beating GPT-4 by over 8 F1 on MNRE.",
      links: { paper: "https://link.springer.com/chapter/10.1007/978-981-97-7707-5_30" },
      bibtex: `@inproceedings{li2024instruction,
  title        = {Instruction tuning large language models for multimodal relation extraction using lora},
  author       = {Li, Zou and Pang, Ning and Zhao, Xiang},
  booktitle    = {International Conference on Web Information Systems and Applications},
  pages        = {364--376},
  year         = {2024},
  organization = {Springer}
}`,
    },
    // 准备转投,暂不展示。中了之后删掉下面的 /* 和 */ 并补全信息即可
    /*
    {
      title: "Advice: Intent-Aware Multimodal Fake News Detection",  // 暂定标题
      authors: ["Zou Li", "..."],
      venue: "",
      venueShort: "",
      year: 2027,
      selected: true,
      tags: ["Multimodal", "Misinformation"],
      image: "",
      tldr: "An advisor–arbiter framework that uses intent analysis as auxiliary evidence, fused through a reliability gate.",
      links: {},
    },
    */
  ],

  /* ---------------- 项目 ----------------
   * url 留空时卡片不可点击;stat 显示在标题右侧(这里用来写角色和时间)
   */
  projects: [
    {
      name: "Social Media Monitoring with Modality-Interactive MoE",
      desc: "Funded by the Hunan Provincial Natural Science Foundation, Youth Student Program. Builds on SSMoE, CAPER and Advice, an intent-aware multimodal fake-news detector.",
      tags: ["Mixture-of-Experts", "Fake-news detection"],
      url: "https://hunan.gov.cn/zqt/zcsd/202601/t20260106_33887354.html",
      image: "",
      stat: "PI, 2026.01 – 2027.12",
    },
    {
      name: "Adaptive MoE Inference for Multimodal LLMs on Edge Devices",
      desc: "Expert-level 2–8-bit mixed quantization (35% less memory), predictive expert caching (40% lower latency) and edge–cloud collaborative inference (over 2× faster).",
      tags: ["Quantization", "Edge inference"],
      url: "",
      image: "",
      stat: "Core member, 2023–2024",
    },
    {
      name: "Multimodal Knowledge Fusion and Federated Privacy",
      desc: "Produced ITMRE and Perturb-and-Restore, and built a domain knowledge graph of 100k+ entities and 500k+ relation triples from social media.",
      tags: ["Knowledge graphs", "Federated unlearning"],
      url: "",
      image: "",
      stat: "Core member, 2022–2023",
    },
  ],

  /* ---------------- 经历(教育 + 实习/工作) ----------------
   * type: "edu" 或 "work",决定时间轴圆点的颜色
   */
  experience: [
    { type: "work", period: "2026.10 – Now", title: "Research Intern", org: "Alibaba Tongyi Lab (Token Foundry), Hangzhou", url: "",
      desc: "Release integration for foundation models: post-training and RL that turn a base model into versions for specific business scenarios." },
    { type: "edu",  period: "2026.03 – 2029.06 (expected)", title: "Ph.D. in Control Science and Engineering", org: "National University of Defense Technology", url: "https://www.nudt.edu.cn/",
      desc: `Big Data and Decision Lab, advised by Prof. <a href="https://xiangz-nudt.github.io/">Xiang Zhao</a>. Research on multi-agent social simulation.` },
    { type: "edu",  period: "2024.09 – 2026.01", title: "M.Eng. in Management Science and Engineering", org: "National University of Defense Technology", url: "https://www.nudt.edu.cn/",
      desc: `Advised by Prof. <a href="https://xiangz-nudt.github.io/">Xiang Zhao</a>. Research on mixture-of-experts and misinformation detection.` },
    { type: "edu",  period: "2020.09 – 2024.06", title: "B.Eng. in Artificial Intelligence", org: "Lanzhou University", url: "https://www.lzu.edu.cn/",
      desc: `School of Information Science and Engineering, advised by Assoc. Prof.
       <a href="https://xxxy.lzu.edu.cn/shiziduiwu/jiaoshiduiwu/fujiaoshou/2020/0920/132702.html">Peng Zhao (赵鹏)</a>.
       Joined an international summer research program co-organized by China's Ministry of Education and UCLA.` },
  ],

  /* ---------------- 荣誉奖项 ---------------- */
  awards: [
    { year: "2024", text: "Outstanding Student Paper Award, WISA 2024" },
    { year: "2024", text: "First-Class Freshman Scholarship, NUDT" },
    { year: "2024", text: "National First Prize, National Undergraduate Optoelectronic Design Contest" },
    { year: "2024", text: "Gold Medal, China Collegiate Programming Contest (CCPC), Gansu" },
    { year: "2023", text: "LONGi 1% Scholarship, Red Cross Society of China" },
    { year: "2021–24", text: "Model Student of Lanzhou University, four consecutive years" },
  ],

  /* ---------------- 学术服务(暂无可留空 []) ---------------- */
  service: [
    { role: "Reviewer", text: "Information Fusion, Knowledge-Based Systems, COLING, ICME" },
  ],

  /* ---------------- 去过的地方(页底地球 + 照片导览) ----------------
   * 地球上每个地点是一个小圆点;下方照片带可左右滑动,滑到哪张,地球上就高亮哪里;点击照片放大
   * 字段说明:
   *   name / nameZh       地名(英文 / 中文)
   *   lat / lon           纬度 / 经度,可在 https://lbs.amap.com/tools/picker 获取(高德给的是 “经度,纬度”)
   *   photo / thumb       大图 / 缩略图,用 tools/process_photos.py 一键生成(见 README)
   *   caption / captionZh 配字(英文用手写体,中文用毛笔字体小字显示)
   *   date                时间,可留空
   *   story               放大后显示的一段话(可选,可写 HTML)
   *   gallery             更多照片(可选),如 ["assets/travel/lanzhou-2.jpg"]
   * 列表顺序就是导览顺序,相邻两站之间会画航线
   */
  travel: [
    { name: "Changsha", nameZh: "长沙", lat: 28.23, lon: 112.94, photo: "assets/travel/changsha.jpg", thumb: "assets/travel/thumb/changsha.jpg",
      caption: "A cable car up Yuelu Mountain. The view the “locals” never bother with turns out to be rather lovely.",
      captionZh: "在岳麓山坐了次缆车，“本地人”不看的风景也还不错" },
    { name: "Hangzhou", nameZh: "杭州", lat: 30.27, lon: 120.15, photo: "assets/travel/hangzhou.jpg", thumb: "assets/travel/thumb/hangzhou.jpg",
      caption: "Day one of my internship at Tongyi.", captionZh: "通义实习第一天", date: "2026.10" },
    { name: "Shennongjia", nameZh: "神农架", lat: 31.74, lon: 110.68, photo: "assets/travel/shennongjia.jpg", thumb: "assets/travel/thumb/shennongjia.jpg",
      caption: "A full-pack trek, all for a sea of clouds.", captionZh: "重装徒步看看云海" },
    { name: "Harbin", nameZh: "哈尔滨", lat: 45.80, lon: 126.53, photo: "assets/travel/harbin.jpg", thumb: "assets/travel/thumb/harbin.jpg",
      caption: "A wander through the city once the contest was over.", captionZh: "比完赛去溜达一圈" },
    { name: "Beijing", nameZh: "北京", lat: 39.90, lon: 116.40, photo: "assets/travel/beijing.jpg", thumb: "assets/travel/thumb/beijing.jpg",
      caption: "Xidan, under a heavy grey sky.", captionZh: "阴沉沉的西单" },
    { name: "Ili", nameZh: "伊犁", lat: 43.92, lon: 81.32, photo: "assets/travel/ili.jpg", thumb: "assets/travel/thumb/ili.jpg",
      caption: "Blue sky, snowy peaks, meadows and pines. Absurdly beautiful.", captionZh: "蓝天雪山草地松树，美得一批" },
    { name: "Ürümqi", nameZh: "乌鲁木齐", lat: 43.83, lon: 87.62, photo: "assets/travel/urumqi.jpg", thumb: "assets/travel/thumb/urumqi.jpg",
      caption: "Off to the meadows with my brother, only to find them all turned gold.", captionZh: "和我哥去看下草甸，但都黄了" },
    { name: "Lanzhou", nameZh: "兰州", lat: 36.06, lon: 103.83, photo: "assets/travel/lanzhou.jpg", thumb: "assets/travel/thumb/lanzhou.jpg",
      caption: "Graduated at last. Thank you, Lanzhou University.", captionZh: "本科毕业啦，谢谢兰大", date: "2024.06" },
    { name: "Menyuan", nameZh: "门源", lat: 37.38, lon: 101.62, photo: "assets/travel/menyuan.jpg", thumb: "assets/travel/thumb/menyuan.jpg",
      caption: "A happy, well-rounded trip, and the quiet strength of a group portrait.", captionZh: "很圆满开心的一次活动，群像的力量" },
    { name: "Hong Kong", nameZh: "香港", lat: 22.29, lon: 114.17, photo: "assets/travel/hongkong.jpg", thumb: "assets/travel/thumb/hongkong.jpg",
      caption: "Next to a star's handprint, mine still looks far too small.", captionZh: "手这么比起来，还是太小了" },
    { name: "Shanghai", nameZh: "上海", lat: 31.24, lon: 121.49, photo: "assets/travel/shanghai.jpg", thumb: "assets/travel/thumb/shanghai.jpg",
      caption: "Blurry, yes, but it has a feeling all its own.", captionZh: "虽然很糊，但是怪有感觉的" },
    { name: "Fuzhou", nameZh: "福州", lat: 26.07, lon: 119.30, photo: "assets/travel/fuzhou.jpg", thumb: "assets/travel/thumb/fuzhou.jpg",
      caption: "Watching the sea with my brother.", captionZh: "和我哥一块看一下海" },
    { name: "Guangzhou", nameZh: "广州", lat: 23.13, lon: 113.24, photo: "assets/travel/guangzhou.jpg", thumb: "assets/travel/thumb/guangzhou.jpg",
      caption: "Liwan still has a charm all its own.", captionZh: "荔湾那里还是挺有感觉的" },
    { name: "Xi'an", nameZh: "西安", lat: 34.22, lon: 108.96, photo: "assets/travel/xian.jpg", thumb: "assets/travel/thumb/xian.jpg",
      caption: "“That old Big Wild Goose Pagoda? What's there to see?”", captionZh: "“烂怂大雁塔有什么可看的”" },
    { name: "Garzê", nameZh: "甘孜", lat: 30.05, lon: 101.96, photo: "assets/travel/garze.jpg", thumb: "assets/travel/thumb/garze.jpg",
      caption: "Western Sichuan in May: still cold, cold, cold.", captionZh: "五月的川西还是很冷冷冷" },
    { name: "Guilin", nameZh: "桂林", lat: 25.27, lon: 110.29, photo: "assets/travel/guilin.jpg", thumb: "assets/travel/thumb/guilin.jpg",
      caption: "Under grey skies, Guilin can hardly claim “the finest scenery under heaven”.", captionZh: "阴天的桂林山水我看难以甲天下" },
  ],

  /* ---------------- 页面底部 “联系我” 文案 ---------------- */
  contact: {
    title: "Say hello.",
    text: "I'm happy to talk about LLM safety, mixture-of-experts, multi-agent simulation or model evaluation. Email is the fastest way to reach me.",
  },

  /* ---------------- 终端小彩蛋 ---------------- */
  terminal: {
    user: "guest",
    host: "zouli",
    autoplay: ["whoami", "cat interests.txt"],
  },
};
