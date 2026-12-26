// Stop order and regular 916 comparison, 16 Dec 2026. Map data © OpenStreetMap contributors, ODbL 1.0.
// https://www.openstreetmap.org/copyright • see about.html#stop-order for sources and limits.
const ridgeStopData = {
  "legs": [
    {
      "id": 2116126,
      "line": "916 Express",
      "board": "Dongzhimen Hub",
      "leave": "Huairou Beidajie",
      "stops": [
        "Dongzhimen Hub",
        "Zuojiazhuang",
        "Sanyuanqiao West",
        "Xibahe",
        "Huairou Bridge North",
        "Miaocheng East",
        "Huaxinwan Xiaoqu",
        "Nanhua",
        "Nanhua Street East End",
        "Nanhuayuan Area 3",
        "Huairou District TCM Hospital",
        "Qingchun Lu Qiyuan",
        "Huguang Xiaoqu",
        "Xinxingju Xiaoqu",
        "Huairou Beidajie",
        "Yangjiayuan",
        "Binhu Xiaoqu",
        "Lixian Street",
        "Houheng Street",
        "Huairou Fuqian East Street",
        "Huairou Bus Station"
      ]
    },
    {
      "id": 16229091,
      "line": "H24",
      "board": "Huairou Beidajie",
      "leave": "Mutianyu Great Wall",
      "stops": [
        "Yujiayuan",
        "Yujiayuan Area 1",
        "Huairou Xueguan Zhongxin",
        "Huairou Beidajie",
        "Guojiawu",
        "Xiaodongzhuang",
        "Xisan Village Entrance",
        "Dongyu",
        "Koutou",
        "Guanduhe",
        "Sanmuyuan",
        "Sanduhe Village Entrance",
        "Sanduhe",
        "Huataizi",
        "Madaoyu South",
        "Madaoyu",
        "Madaoyu North",
        "Weidian South",
        "Weidian",
        "Weidian North",
        "Mutianyu Roundabout",
        "Mutianyu Office",
        "Mutianyu Village",
        "Mutianyu Great Wall",
        "Mutianyu Office",
        "Xinying",
        "Deshuiwan",
        "Deshuiwan West",
        "Bohaisuo Primary School",
        "Bohaisuo East",
        "Bohaisuo",
        "Bohaisuo Junction",
        "Bohaisuo West",
        "Bohai Clinic",
        "Baimu",
        "Jingyu Junction",
        "Shayu Village East",
        "Shayu",
        "Shayu Village West",
        "Bohai Town Government",
        "Nanye Village East",
        "Nanye",
        "Bohai Town Beitaizi",
        "Xinglongcheng",
        "Huanghuazhen Village",
        "Huanghuazhen Lukou"
      ]
    },
    {
      "id": 16229142,
      "line": "H24",
      "board": "Mutianyu Great Wall",
      "leave": "Huairou Beidajie",
      "stops": [
        "Huanghuazhen Lukou",
        "Huanghuazhen Village",
        "Xinglongcheng",
        "Bohai Town Beitaizi",
        "Nanye",
        "Nanye Village East",
        "Bohai Town Government",
        "Shayu Village West",
        "Shayu",
        "Shayu Village East",
        "Jingyu Junction",
        "Baimu",
        "Bohai Clinic",
        "Bohaisuo West",
        "Bohaisuo Junction",
        "Bohaisuo",
        "Bohaisuo East",
        "Bohaisuo Primary School",
        "Deshuiwan West",
        "Deshuiwan",
        "Xinying",
        "Mutianyu Office",
        "Mutianyu Village",
        "Mutianyu Great Wall",
        "Mutianyu Office",
        "Mutianyu Roundabout",
        "Weidian North",
        "Weidian",
        "Weidian South",
        "Madaoyu North",
        "Madaoyu",
        "Madaoyu South",
        "Huataizi",
        "Sanduhe",
        "Sanduhe Village Entrance",
        "Sanmuyuan",
        "Guanduhe",
        "Koutou",
        "Dongyu",
        "Xisan Village Entrance",
        "Xiaodongzhuang",
        "Guojiawu",
        "Huairou Beidajie",
        "Huairou Xueguan Zhongxin",
        "Yujiayuan Area 1",
        "Yujiayuan"
      ]
    },
    {
      "id": 2118748,
      "line": "916 Express",
      "board": "Huairou Beidajie",
      "leave": "Dongzhimen Hub",
      "stops": [
        "Huairou Bus Station",
        "Huairou Fuqian East Street",
        "Houheng Street",
        "Lixian Street",
        "Binhu Xiaoqu",
        "Yangjiayuan",
        "Huairou Beidajie",
        "Xinxingju Xiaoqu",
        "Huguang Xiaoqu",
        "Qingchun Lu Qiyuan",
        "Huairou District TCM Hospital",
        "Nanhuayuan Area 3",
        "Nanhua Street East End",
        "Nanhua",
        "Huaxinwan Xiaoqu",
        "Miaocheng East",
        "Huairou Bridge North",
        "Taiyanggong Bridge",
        "Xibahe",
        "Sanyuanqiao West",
        "Zuojiazhuang",
        "Dongzhimen Hub"
      ]
    }
  ],
  "regularOverlap": [
    {
      "express": 2116126,
      "regular": 2118747,
      "stops": [
        "Zuojiazhuang"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118747,
      "stops": [
        "Huairou Bridge North"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118747,
      "stops": [
        "Miaocheng East"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118747,
      "stops": [
        "Huaxinwan Xiaoqu"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118747,
      "stops": [
        "Nanhua"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118747,
      "stops": [
        "Yangjiayuan",
        "Binhu Xiaoqu",
        "Lixian Street",
        "Houheng Street"
      ],
      "samePlatforms": true,
      "edge": "before",
      "expressCue": "Huairou Beidajie",
      "regularCue": "Yujiayuan Area 1"
    },
    {
      "express": 2116126,
      "regular": 2118747,
      "stops": [
        "Huairou Bus Station"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118746,
      "stops": [
        "Zuojiazhuang"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118746,
      "stops": [
        "Huairou Bridge North",
        "Miaocheng East",
        "Huaxinwan Xiaoqu",
        "Nanhua"
      ],
      "samePlatforms": true,
      "edge": "before",
      "expressCue": "Xibahe",
      "regularCue": "Jiaocun"
    },
    {
      "express": 2116126,
      "regular": 2118746,
      "stops": [
        "Yangjiayuan"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118746,
      "stops": [
        "Binhu Xiaoqu"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118746,
      "stops": [
        "Lixian Street"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118746,
      "stops": [
        "Houheng Street"
      ],
      "samePlatforms": false
    },
    {
      "express": 2116126,
      "regular": 2118746,
      "stops": [
        "Huairou Bus Station"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118747,
      "stops": [
        "Huairou Bus Station"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118747,
      "stops": [
        "Houheng Street"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118747,
      "stops": [
        "Lixian Street"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118747,
      "stops": [
        "Binhu Xiaoqu"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118747,
      "stops": [
        "Yangjiayuan"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118747,
      "stops": [
        "Nanhua",
        "Huaxinwan Xiaoqu",
        "Miaocheng East",
        "Huairou Bridge North"
      ],
      "samePlatforms": true,
      "edge": "after",
      "expressCue": "Taiyanggong Bridge",
      "regularCue": "Jiaocun"
    },
    {
      "express": 2118748,
      "regular": 2118747,
      "stops": [
        "Zuojiazhuang"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118746,
      "stops": [
        "Huairou Bus Station"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118746,
      "stops": [
        "Houheng Street",
        "Lixian Street",
        "Binhu Xiaoqu",
        "Yangjiayuan"
      ],
      "samePlatforms": true,
      "edge": "after",
      "expressCue": "Huairou Beidajie",
      "regularCue": "Yujiayuan Area 1"
    },
    {
      "express": 2118748,
      "regular": 2118746,
      "stops": [
        "Nanhua"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118746,
      "stops": [
        "Huaxinwan Xiaoqu"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118746,
      "stops": [
        "Miaocheng East"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118746,
      "stops": [
        "Huairou Bridge North"
      ],
      "samePlatforms": false
    },
    {
      "express": 2118748,
      "regular": 2118746,
      "stops": [
        "Zuojiazhuang"
      ],
      "samePlatforms": false
    }
  ]
};
if (typeof module !== 'undefined') module.exports = ridgeStopData;
