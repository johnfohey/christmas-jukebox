/*
  The 7 albums. Every video ID below was checked on YouTube on 2026-12-07:
  the playlist page was opened, the track order compared with the album,
  and each video was confirmed to allow embedding.
  "source" names the YouTube playlist the IDs were taken from.
  "cover" is the video whose thumbnail shows the album cover.
*/
window.ALBUMS = [
  {
    key: "kids",
    title: "First Christmas Record For Children",
    artist: "Various Artists",
    source: "OLAK5uy_mi94lUG_v6kHunj69vM_i1o48M4qPDpAA",
    cover: "7RIcQ2bQmZI",
    label: "#c8102e",
    tracks: [
      { id: "7RIcQ2bQmZI", title: "Here Comes Santa Claus (Down Santa Claus Lane)", artist: "Doris Day" },
      { id: "eq2Yai0NVa0", title: "I Saw Mommy Kissing Santa Claus", artist: "Jimmy Boyd" },
      { id: "43_d0u4WeGY", title: "The Littlest Snowman", artist: "Bob Keeshan" },
      { id: "FfktqddhT1A", title: "Rudolph the Red-Nosed Reindeer (78rpm Version)", artist: "Gene Autry" },
      { id: "-qjh5h59W3M", title: "Suzy Snowflake (78 rpm Version)", artist: "Rosemary Clooney" },
      { id: "OcNN5IqaxXU", title: "Frosty the Snowman", artist: "Mitch Miller & The Sing-Along Gang" },
      { id: "6f6wRQVscNI", title: "'Twas the Night Before Christmas", artist: "Ray Heatherton" },
      { id: "eJoXGQACjxs", title: "Jingle Bells", artist: "Arthur Godfrey" },
      { id: "AT-JkmxDV2g", title: "He'll Be Coming Down The Chimney", artist: "Gene Autry" },
      { id: "dizv-GfDdFI", title: "Santa Claus Is Coming To Town", artist: "Bob Hannon" },
      { id: "c9aciwrS-8o", title: "C-H-R-I-S-T-M-A-S", artist: "Rosemary Clooney" },
      { id: "S5e96yrc8_M", title: "Silent Night, Holy Night", artist: "Mitch Miller & The Sing-Along Gang" }
    ]
  },
  {
    key: "bing",
    title: "Merry Christmas",
    artist: "Bing Crosby",
    source: "PLXgUstcYt9KuLMQ1gt9jKmQB5ZSMqs9HF",
    cover: "CYnJSBhm8wQ",
    label: "#1f6f43",
    tracks: [
      { id: "CYnJSBhm8wQ", title: "Silent Night" },
      { id: "pjbpzgFU2V0", title: "Adeste Fideles (Oh, Come, All Ye Faithful)" },
      { id: "t_xq3Bj_tas", title: "White Christmas" },
      { id: "k3vTuhM0LJ0", title: "God Rest Ye Merry, Gentlemen" },
      { id: "mi6Tok9PiDs", title: "Faith Of Our Fathers" },
      { id: "MgaynmY4BNM", title: "I'll Be Home For Christmas (If Only In My Dreams)" },
      { id: "q0kxlFLvGJg", title: "Jingle Bells", artist: "Bing Crosby with the Andrews Sisters" },
      { id: "Vhv_47ghQuY", title: "Santa Claus Is Comin' To Town", artist: "Bing Crosby with the Andrews Sisters" },
      { id: "45UDPTEvIec", title: "Silver Bells" },
      { id: "d82Xzey-4B4", title: "It's Beginning To Look Like Christmas" },
      { id: "bNHSO3k30Ow", title: "Christmas In Killarney" },
      { id: "BtdEufWBDo8", title: "Mele Kalikimaka", artist: "Bing Crosby with the Andrews Sisters" }
    ]
  },
  {
    key: "elvis",
    title: "Elvis' Christmas Album",
    artist: "Elvis Presley",
    source: "PLKtm2G15Yd1CiSPXRUsCkVRHwgjtpw3NR",
    cover: "q7a1gvEPv8E",
    label: "#b8860b",
    tracks: [
      { id: "q7a1gvEPv8E", title: "Santa Claus Is Back In Town" },
      { id: "zBaHcDrBdg8", title: "White Christmas" },
      { id: "MKSdxDAg8Tw", title: "Here Comes Santa Claus" },
      { id: "eOuefTGW_1o", title: "I'll Be Home For Christmas" },
      { id: "NqwENLwSTWQ", title: "Blue Christmas" },
      { id: "wyHsBKr6svE", title: "Santa Bring My Baby Back (To Me)" },
      { id: "KZbdXlb-S8g", title: "O Little Town Of Bethlehem" },
      { id: "JbEwjJfThs8", title: "Silent Night" },
      { id: "xIb7SWcF2tM", title: "(There'll Be) Peace In The Valley (For Me)" },
      { id: "cc3La_tVn5I", title: "I Believe" },
      { id: "W1TJ2ej_vKo", title: "Take My Hand, Precious Lord" },
      { id: "zcXmzVcPAaA", title: "It Is No Secret (What God Can Do)" }
    ]
  },
  {
    key: "vince",
    title: "A Charlie Brown Christmas",
    artist: "Vince Guaraldi Trio",
    source: "PLZtmCBlOfw8lQQ-WaN7g8sk0xp4IBuP2g",
    cover: "t-ulBNozjN4",
    label: "#2a7d4f",
    tracks: [
      { id: "t-ulBNozjN4", title: "O Tannenbaum" },
      { id: "ugvNbgzXhvk", title: "What Child Is This" },
      { id: "39b61_d0SMg", title: "My Little Drum" },
      { id: "StDWreYwV6o", title: "Linus And Lucy" },
      { id: "1TVscZqMwuk", title: "Christmas Time Is Here (Instrumental)" },
      { id: "grMwyDNCpyo", title: "Christmas Time Is Here (Vocal)" },
      { id: "CSnfgs6NJ8o", title: "Skating" },
      { id: "PT7unrH55qg", title: "Hark, The Herald Angels Sing" },
      { id: "2--a88MKHZc", title: "Christmas Is Coming" },
      { id: "XFYbjkvjlxs", title: "Für Elise" },
      { id: "9OLbkA5WVdw", title: "The Christmas Song" },
      { id: "rosev5YX5Gk", title: "Greensleeves" }
    ]
  },
  {
    key: "dean",
    title: "The Dean Martin Christmas Album",
    artist: "Dean Martin",
    /* Track list of the 1966 Reprise LP (R/RS 6222), as on Wikipedia and on this playlist.
       The list in the request had "It's Beginning to Look a Lot Like Christmas"
       instead of "The Things We Did Last Summer" and a different order;
       that list matches only an unofficial "full album mix" video (7iVbKQjX-hI). */
    source: "PL1bUJrucwnBDWjZ0GteVSpiXNyobw8hmX",
    cover: "JyfRrgaR5vc",
    label: "#8b1a1a",
    tracks: [
      { id: "JyfRrgaR5vc", title: "White Christmas" },
      { id: "O6_2dL6scLM", title: "Jingle Bells" },
      { id: "VcGSdLgq3vo", title: "I'll Be Home for Christmas" },
      { id: "xN5t_fZ-n40", title: "Blue Christmas" },
      { id: "5pc4wrPGnOs", title: "Let It Snow! Let It Snow! Let It Snow!" },
      { id: "8OkMQ6ay9Do", title: "A Marshmallow World" },
      { id: "ynJdJy_bPIw", title: "Silver Bells" },
      { id: "5o6sCKIh4L4", title: "Winter Wonderland" },
      { id: "MnC5Bjpkc-U", title: "The Things We Did Last Summer" },
      { id: "MTbocZM7thQ", title: "Silent Night" }
    ]
  },
  {
    key: "carpenters",
    title: "Christmas Portrait (Special Edition)",
    artist: "Carpenters",
    source: "OLAK5uy_kZ343N2yWT3mheNEVo_qyjojSauiHi-gc",
    cover: "vblSw_CpsSY",
    label: "#c41e3a",
    tracks: [
      { id: "vblSw_CpsSY", title: "It Came Upon A Midnight Clear" },
      { id: "tlyjCEyhYAE", title: "Overture (An Old Fashioned Christmas)" },
      { id: "AQbRV27aLzA", title: "An Old Fashioned Christmas" },
      { id: "AGt6u00hceY", title: "Christmas Waltz" },
      { id: "_LGt_Ro2o5Q", title: "Sleigh Ride" },
      { id: "x69MebXNeRM", title: "It's Christmas Time / Sleep Well, Little Children" },
      { id: "_OkhglTkoQ0", title: "Have Yourself A Merry Little Christmas" },
      { id: "yYXD5afFT8I", title: "Santa Claus Is Comin' To Town" },
      { id: "g1AMmk_IZYw", title: "Christmas Song (Chestnuts Roasting On An Open Fire)" },
      { id: "NdO32qYhwq0", title: "Carol Of The Bells" },
      { id: "Y5D6QL8V9nw", title: "Merry Christmas Darling (Remix)" },
      { id: "njNLyuEt5aQ", title: "Christ Is Born" },
      { id: "oM5yy0Liq7M", title: "O Holy Night" },
      { id: "tNaD5P68cCw", title: "(There's No Place Like) Home For The Holidays" },
      { id: "ElSwz0kZqv0", title: "Medley: Here Comes Santa Claus / Frosty The Snowman / Rudolph The Red-Nosed Reindeer / Good King Wenceslas" },
      { id: "tjlCFWXnE6k", title: "Medley: Winter Wonderland / Silver Bells / White Christmas" },
      { id: "9AnbJntCa7o", title: "Ave Maria" },
      { id: "VWqqO-_llOI", title: "Selections From \"Nutcracker\"" },
      { id: "RSNAGWVUFbw", title: "Little Altar Boy" },
      { id: "ibOaaWLxbVM", title: "I'll Be Home For Christmas" },
      { id: "LhB8JZgVWpU", title: "Silent Night" }
    ]
  },
  {
    key: "brenda",
    title: "Merry Christmas from Brenda Lee",
    artist: "Brenda Lee",
    source: "PL7Sv7aQs2p0WzuCiy5RDOrzR95Uzbr4XG",
    cover: "U7jdVEzdM3Q",
    coverWide: true,
    label: "#1b5e3a",
    tracks: [
      { id: "TFsZy9t-qDc", title: "Rockin' Around The Christmas Tree" },
      { id: "U7jdVEzdM3Q", title: "This Time Of The Year" },
      { id: "Uq6dZGgsKuk", title: "Jingle Bell Rock" },
      { id: "ToOPgv2hRoU", title: "Strawberry Snow" },
      { id: "yUnKnpCh67A", title: "Santa Claus Is Comin' To Town" },
      { id: "ZrvGAU9eYEw", title: "Silver Bells" },
      { id: "udC7RJtGD04", title: "Winter Wonderland" },
      { id: "JjuVXl9HYw8", title: "Blue Christmas" },
      { id: "fMkCI-n6eRY", title: "A Marshmallow World" },
      { id: "Wpq1aSb4VDs", title: "Christmas Will Be Just Another Lonely Day" },
      { id: "BbKWbftT_Qg", title: "Frosty The Snowman" },
      { id: "HpMUKAbQ7AA", title: "The Angel And The Little Blue Bell" }
    ]
  }
];
