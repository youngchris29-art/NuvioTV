# Nuvio iOS release watch

Appended by `scripts/ios/check-release.sh` (daily via the nuvio-ipad launch agent). Newest at the bottom. Notes are upstream's own text.

## 0.6.4-beta — 2026-10-23

https://github.com/NuvioMedia/NuvioMobile/releases/tag/0.6.4-beta

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-0.6.4-full-release.ipa

> - 8683505d fix(details): animate ratings on tablet @tapframe  
> - e6a05d1d feat(ios): support duo layout @tapframe  
> - b6287380 fix(deps): update haze to 1.7.3 @tapframe  
> - [fix(trakt): keep continue watching when a progress request fails (#2366)](https://github.com/NuvioMedia/NuvioMobile/pull/2366) @kernexshadow  
> - [perf(streams): compile badge rules once per change (#2365)](https://github.com/NuvioMedia/NuvioMobile/pull/2365) @kernexshadow  
> - [perf(debrid): cache stream filter regexes and reuse stream facts (#2362)](https://github.com/NuvioMedia/NuvioMobile/pull/2362) @kernexshadow  
> - [i18n(el): sync the Greek locale with 0.6.3 (player badges, Simkl statuses, engine switch, party chat) (#2359)](https://github.com/NuvioMedia/NuvioMobile/pull/2359) @nosvasedis  
> - [feat(i18n): complete pt-BR player badges and watch party strings (#2338)](https://github.com/NuvioMedia/NuvioMobile/pull/2338) @jhojhocraazy  
> - [Replace libass renderer with atlas pipeline from Plezy (#2346)](https://github.com/NuvioMedia/NuvioMobile/pull/2346) @skoruppa  
> - [Update Hungarian translations (#2341)](https://github.com/NuvioMedia/NuvioMobile/pull/2341) @emgeje  
> - [i18n(vi): update strings.xml and strings_party.xml (#2339)](https://github.com/NuvioMedia/NuvioMobile/pull/2339) @blueocean2308  
> - 90ab7f95 fix(ratings): use real imdb logo and grey label @tapframe  
> - d9046775 feat(home): show ratings and age rating on hero @tapframe  
> - b9fbc09c fix(player): keep side panels clear of the navigation bar @tapframe  
> - 83e528f0 feat(player): choose a badge pack for the player @tapframe  
> - [Complete Spanish mobile translations (#2344)](https://github.com/NuvioMedia/NuvioMobile/pull/2344) @IberianSoldierPC  
> - [fix(ios): keep hardware decoding when PiP is interrupted by Notification Center (#2306)](https://github.com/NuvioMedia/NuvioMobile/pull/2306) @WhiteGiso  
> - [fix(android): scale ExoPlayer subtitles with the PiP window size (#2314)](https://github.com/NuvioMedia/NuvioMobile/pull/2314) @sap6  
> - [feat(player): auto-sync add-on subtitles on the libmpv engine (#2275)](https://github.com/NuvioMedia/NuvioMobile/pull/2275) @kernexshadow  
> 
> 

## 0.6.5-beta — 2026-10-27

https://github.com/NuvioMedia/NuvioMobile/releases/tag/0.6.5-beta

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-0.6.5-full-release.ipa

> - [feat(i18n): translate subtitle render scale and hero ratings settings (#2402)](https://github.com/NuvioMedia/NuvioMobile/pull/2402) @jhojhocraazy  
> - 2c69902b fix(servers): keep title lookups working between episodes @tapframe  
> - [Updated Bulgarian translations - fixes, party file, new strings (#2397)](https://github.com/NuvioMedia/NuvioMobile/pull/2397) @viiktr  
> - 88c9b4ce feat(player): split video and controls at the duo fold @tapframe  
> - [fix(debrid): recognize language words in release names (#2364)](https://github.com/NuvioMedia/NuvioMobile/pull/2364) @kernexshadow  
> - [i18n(vi): update latest Vietnamese strings (#2370)](https://github.com/NuvioMedia/NuvioMobile/pull/2370) @blueocean2308  
> - c85dc721 feat(player): remove source name from paused player @tapframe  
> - [l10n: complete missing Italian translations (#2371)](https://github.com/NuvioMedia/NuvioMobile/pull/2371) @WhiteGiso  
> - [Player chapters: progress bar marks, chapter name and a chapters panel (#2174)](https://github.com/NuvioMedia/NuvioMobile/pull/2174) @kernexshadow  
> 

## 0.6.6-beta — 2026-10-31

https://github.com/NuvioMedia/NuvioMobile/releases/tag/0.6.6-beta

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-0.6.6-full-release.ipa

> - [Translation improvements and adjustments for Slovak language + added translated new strings files (#2448)](https://github.com/NuvioMedia/NuvioMobile/pull/2448) @mmsw91
> - [improve player badge codec detection and add filename matching (#2414)](https://github.com/NuvioMedia/NuvioMobile/pull/2414) @skoruppa
> - [Add intro, outro and recap skipping from MKV chapter titles (#2446)](https://github.com/NuvioMedia/NuvioMobile/pull/2446) @skoruppa 
> - [feat(i18n): translate settings groups, subtitle appearance and ASS render modes (#2435)](https://github.com/NuvioMedia/NuvioMobile/pull/2435) @jhojhocraazy
> - Update Vietnamese translations ([#2441](https://github.com/NuvioMedia/NuvioMobile/pull/2441), [#2411](https://github.com/NuvioMedia/NuvioMobile/pull/2411)) @blueocean2308
> - Add subtitle customization with saved styles, custom font imports, appearance controls and a live preview, including fixes for font rendering, subtitle loading, track changes and style updates while paused. @tapframe
> - [Updated Bulgarian translations (#2424)](https://github.com/NuvioMedia/NuvioMobile/pull/2424) @viiktr
> - [fix(ios): resume PiP right after Notification Center (#2418)](https://github.com/NuvioMedia/NuvioMobile/pull/2418) @WhiteGiso
> - c7ff35f0 feat(settings): group settings and split playback pages @tapframe
> - 96061025 fix(ratings): show IMDb ratings with one decimal @tapframe
> - 2f0185ce feat(details): label unreleased episodes as unavailable @tapframe
> - 87795e97 fix(settings): save and restore the selected app icon @tapframe
> - [Draw ASS subtitles onto video frames via setVideoEffects + ASS Render Mode setting (#2394)](https://github.com/NuvioMedia/NuvioMobile/pull/2394) @skoruppa
> - 45af99c4 fix(player): skip drag handling while controls are locked @tapframe
> - [fix(player): offline playback performance and reliability (#2383)](https://github.com/NuvioMedia/NuvioMobile/pull/2383) @guuilp
> - [feat(player): Auto engine selection and engine failover (#2192)](https://github.com/NuvioMedia/NuvioMobile/pull/2192) @guuilp
> 

## 0.6.7-beta — 2026-11-04

https://github.com/NuvioMedia/NuvioMobile/releases/tag/0.6.7-beta

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-0.6.7-full-release.ipa

> - 9f18bfee feat(player): resize video beside watch party panel @tapframe  
> - [Fix addon ASS subtitles not rendering with libass on Android (#2507)](https://github.com/NuvioMedia/NuvioMobile/pull/2507) @skoruppa  
> - [fix(ios): declare long-form video audio so playback is not shown as music (#2419)](https://github.com/NuvioMedia/NuvioMobile/pull/2419) @WhiteGiso  
> - [locales: add and update Arabic settings translations (#2498)](https://github.com/NuvioMedia/NuvioMobile/pull/2498) @aliabdoxd14  
> - [Add missing Polish translations (#2495)](https://github.com/NuvioMedia/NuvioMobile/pull/2495) @skoruppa  
> - [Keep stream info and current stream marker with reused links (#2494)](https://github.com/NuvioMedia/NuvioMobile/pull/2494) @skoruppa  
> - [i18n: harmonize French terminology with Nuvio TV (#2481)](https://github.com/NuvioMedia/NuvioMobile/pull/2481) @SK-Gits  
> - [l10n: complete missing Italian translations (#2482)](https://github.com/NuvioMedia/NuvioMobile/pull/2482) @WhiteGiso  
> - [Add mark as watched to continue watching menu (#2493)](https://github.com/NuvioMedia/NuvioMobile/pull/2493) @skoruppa  
> - [fix(player): prevent auto failover loop and fix anime engine selection (#2467)](https://github.com/NuvioMedia/NuvioMobile/pull/2467) @guuilp  
> - [feat(i18n): complete and update Turkish (tr) localization (#2472)](https://github.com/NuvioMedia/NuvioMobile/pull/2472) @stuntsnakee  
> - [Fix line breaks in the Spanish P2P consent text (#2470)](https://github.com/NuvioMedia/NuvioMobile/pull/2470) @IberianSoldierPC  
> - [Update Spanish mobile translations (#2468)](https://github.com/NuvioMedia/NuvioMobile/pull/2468) @IberianSoldierPC  
> - [i18n(el): sync the Greek locale with 0.6.6 (settings realignment, chapters, subtitle appearance) (#2466)](https://github.com/NuvioMedia/NuvioMobile/pull/2466) @nosvasedis  
> - [Update Bulgarian strings for clarity and accuracy after latest update (#2463)](https://github.com/NuvioMedia/NuvioMobile/pull/2463) @viiktr  
> - [i18n(vi): update latest Vietnamese strings (#2460)](https://github.com/NuvioMedia/NuvioMobile/pull/2460) @blueocean2308  
> - [feat(i18n): refine fr translations and align Nuvio Mobile with Nuvio TV (#2459)](https://github.com/NuvioMedia/NuvioMobile/pull/2459) @SK-Gits  
> - [fix(i18n): pt-BR wording follow-up to #2435 (#2455)](https://github.com/NuvioMedia/NuvioMobile/pull/2455) @jhojhocraazy  
> - [Skip button timer resets when chapters replace API intervals (#2457)](https://github.com/NuvioMedia/NuvioMobile/pull/2457) @skoruppa  
> - [add video hash computation and subtitle extras parity with TV (#2450)](https://github.com/NuvioMedia/NuvioMobile/pull/2450) @skoruppa  
> - [i18n(ar): complete the Arabic mobile translations (#2368)](https://github.com/NuvioMedia/NuvioMobile/pull/2368) @abdulamalik  
> - [fix(ios): publish Now Playing only on playback changes (#2420)](https://github.com/NuvioMedia/NuvioMobile/pull/2420) @WhiteGiso  
> - [fix(i18n): localize Episode N on remaining UI (#2254)](https://github.com/NuvioMedia/NuvioMobile/pull/2254) @blueocean2308  
> 

## 0.6.8-beta — 2026-11-05

https://github.com/NuvioMedia/NuvioMobile/releases/tag/0.6.8-beta

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-0.6.8-full-release.ipa

> - 0403e6f6 fix(player): detach mpv surfaces on the playback thread @tapframe  
> - 68c815b2 feat(streams): update blur @tapframe  
> - b90454d7 feat(details): update blur @tapframe  
> - [fix(ios): keep an add-on subtitle selected before mpv loads the file (#2517)](https://github.com/NuvioMedia/NuvioMobile/pull/2517) @skoruppa  
> - [sync ASS/SSA add-on subtitles drawn by libass (#2515)](https://github.com/NuvioMedia/NuvioMobile/pull/2515) @skoruppa  
> - [fix(i18n): drop trailing period from two pt-BR descriptions (#2506)](https://github.com/NuvioMedia/NuvioMobile/pull/2506) @jhojhocraazy  
> - [fix(player): stop Exo/libmpv auto-switch ping-pong on the same source (#2485)](https://github.com/NuvioMedia/NuvioMobile/pull/2485) @halibiram  
> - [fix(player): resume a closed torrent stream at the stalled frame (#2479)](https://github.com/NuvioMedia/NuvioMobile/pull/2479) @halibiram  
> - [feat(player): audio downmix and center mix on Android (#2456)](https://github.com/NuvioMedia/NuvioMobile/pull/2456) @kernexshadow  
> 

## 0.6.9-beta — 2026-11-06

https://github.com/NuvioMedia/NuvioMobile/releases/tag/0.6.9-beta

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-0.6.9-full-release.ipa

> - ff522ec9 fix(i18n): add Tamil to iOS @tapframe  
> - [fix(skip-intro): drop open-ended Anime-Skip segments and prefer AniSkip (#2539)](https://github.com/NuvioMedia/NuvioMobile/pull/2539) @skoruppa  
> - [fix(player): leave edge swipes to the back gesture and lock tablets to landscape (#2542)](https://github.com/NuvioMedia/NuvioMobile/pull/2542) @skoruppa  
> - 2f9f4ae6 feat(settings): add ratings source picker @tapframe  
> - 9c26a7cf feat(details): add star ratings for titles and episodes @tapframe  
> - 1255999d feat(mdblist): sync and save ratings @tapframe  
> - 6982ec7d feat(simkl): save and read title ratings @tapframe  
> - 32298713 feat(tracking): add rating source setting @tapframe  
> - d816059e feat(streams): make chips see-through over backdrops @tapframe  
> - 9877adfc feat(details): fade tablet artwork into the cinematic backdrop @tapframe  
> - 5cf73ccc feat(details): show the cinematic backdrop behind the floating header @tapframe  
> - f6ac2840 feat(details): make buttons and chips see-through over backdrops @tapframe  
> - [i18n: add French strings for audio downmix, amplification and delay (#2532)](https://github.com/NuvioMedia/NuvioMobile/pull/2532) @SK-Gits  
> - [fix(player): allow playback during calls with ExoPlayer (#2531)](https://github.com/NuvioMedia/NuvioMobile/pull/2531) @sap6  
> - [i18n(vi): update translations for strings.xml and autosync_toast_strings.xml (#2530)](https://github.com/NuvioMedia/NuvioMobile/pull/2530) @blueocean2308  
> - [fix(i18n): update Bengali (বাংলা) localization and sync missing strings (#2529)](https://github.com/NuvioMedia/NuvioMobile/pull/2529) @TanvirSdq  
> - [feat(i18n): add Tamil language support and UI localization (#2528)](https://github.com/NuvioMedia/NuvioMobile/pull/2528) @vijay3695  
> - [Fix Arabic page-title wrapping in shared screen header (#2063)](https://github.com/NuvioMedia/NuvioMobile/pull/2063) @i7xre  
> 

## 0.6.10-beta — 2026-11-08

https://github.com/NuvioMedia/NuvioMobile/releases/tag/0.6.10-beta

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-0.6.10-full-release.ipa

> - c1dfd989 fix(player): start playback service as a normal service first (NUVIO-MOBILE-D9 NUVIO-MOBILE-9E NUVIO-MOBILE-9M NUVIO-MOBILE-PC) @tapframe  
> - 6ad2d9ba fix(player): cap buffer start times at the min buffer (NUVIO-MOBILE-1VH) @tapframe  
> - 81dc761e fix(player): guard caption setting reads (NUVIO-MOBILE-25M) @tapframe  
> - d534d14e fix(network): treat SSL setup errors as failed requests (NUVIO-MOBILE-254 NUVIO-MOBILE-3N) @tapframe  
> - 8172e682 fix(watched): copy unsynced keys before saving (NUVIO-MOBILE-260) @tapframe  
> - [i18n: add French translation for ratings strings (#2562)](https://github.com/NuvioMedia/NuvioMobile/pull/2562) @SK-Gits  
> - [i18n(el): sync the Greek locale with 0.6.9 (playback audio, downmix, ratings) (#2561)](https://github.com/NuvioMedia/NuvioMobile/pull/2561) @nosvasedis  
> - [i18n(he): translate party strings into Hebrew (#2557)](https://github.com/NuvioMedia/NuvioMobile/pull/2557) @haveAnIssue  
> - [i18n(he): translate servers strings into Hebrew (#2556)](https://github.com/NuvioMedia/NuvioMobile/pull/2556) @haveAnIssue  
> - [i18n(he): translate pip strings into Hebrew (#2555)](https://github.com/NuvioMedia/NuvioMobile/pull/2555) @haveAnIssue  
> - [i18n(he): translate autosync strings into Hebrew (#2553)](https://github.com/NuvioMedia/NuvioMobile/pull/2553) @haveAnIssue  
> - [i18n(he): translate mdblist strings into Hebrew (#2552)](https://github.com/NuvioMedia/NuvioMobile/pull/2552) @haveAnIssue  
> - [i18n(he): translate ratings strings into Hebrew (#2551)](https://github.com/NuvioMedia/NuvioMobile/pull/2551) @haveAnIssue  
> - [Update Japanese translation (#2559)](https://github.com/NuvioMedia/NuvioMobile/pull/2559) @Joe00011  
> - [i18n(vi): translate ratings strings into Vietnamese (#2550)](https://github.com/NuvioMedia/NuvioMobile/pull/2550) @blueocean2308  
> - 82ca7d11 fix(player): reset addon subtitles only when the source changes @tapframe  
> - [feat(autosync): shared engine, enable on iOS (#2535)](https://github.com/NuvioMedia/NuvioMobile/pull/2535) @skoruppa  
> - [fix(mdblist): remap anime episodes between addon and TMDB numbering (TV parity) (#2516)](https://github.com/NuvioMedia/NuvioMobile/pull/2516) @kernexshadow  
> 

## 0.6.11-beta — 2026-11-10

https://github.com/NuvioMedia/NuvioMobile/releases/tag/0.6.11-beta

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-0.6.11-full-release.ipa

> - 9c2d0902 fix(mdblist): reuse progress and watched lists until a remap changes them @tapframe  
> - daa966d3 fix(auth): stay signed in when session refresh fails @tapframe  
> - [fix(player): center opening overlay backdrop on tall screens (#2585)](https://github.com/NuvioMedia/NuvioMobile/pull/2585) @yvngjoon  
> - f004557c fix(player): show mpv error details on the error screen @tapframe  
> - [fix(autosync): allow AutoSync without a preferred language, enable forced subs and AutoSync by default (#2578)](https://github.com/NuvioMedia/NuvioMobile/pull/2578) @skoruppa  
> - [feat(hero): smart horizontal framing for cropped backdrops (#2538)](https://github.com/NuvioMedia/NuvioMobile/pull/2538) @skoruppa  
> - [Add and update Bulgarian strings in strings.xml (#2576)](https://github.com/NuvioMedia/NuvioMobile/pull/2576) @viiktr  
> - [i18n: harmonize French wording with Nuvio TV (#2575)](https://github.com/NuvioMedia/NuvioMobile/pull/2575) @SK-Gits  
> - [fix(autosync): search further when a restored subtitle does not fit (#2537)](https://github.com/NuvioMedia/NuvioMobile/pull/2537) @skoruppa  
> 

## 0.6.12-beta — 2026-11-12

https://github.com/NuvioMedia/NuvioMobile/releases/tag/0.6.12-beta

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-0.6.12-full-release.ipa

> - [feat(player): chapters setting for every engine, chapters on iOS and a chapter title toggle (#2609)](https://github.com/NuvioMedia/NuvioMobile/pull/2609) @skoruppa  
> - [fix(collections): respect "Show catalog type" in folders (#2608)](https://github.com/NuvioMedia/NuvioMobile/pull/2608) @skoruppa  
> - [fix(player): show the real cause of playback errors, like NuvioTV (#2607)](https://github.com/NuvioMedia/NuvioMobile/pull/2607) @skoruppa  
> - [fix(player): use the audio clock when mpv video time drops to 0 (#2605)](https://github.com/NuvioMedia/NuvioMobile/pull/2605) @skoruppa  
> - [fix(player): add an SPS/PPS init segment to HLS streams that lack them (#2606)](https://github.com/NuvioMedia/NuvioMobile/pull/2606) @skoruppa  
> - [fix(player): decode DASH MIME query hints before detection (#2600)](https://github.com/NuvioMedia/NuvioMobile/pull/2600) @retrocodes12  
> - [i18n(vi): update latest Vietnamese strings (#2601)](https://github.com/NuvioMedia/NuvioMobile/pull/2601) @blueocean2308  
> - [fix(streams): keep tokenized links for reuse and refresh expired saved links (#2598)](https://github.com/NuvioMedia/NuvioMobile/pull/2598) @skoruppa  
> - [i18n: add French string for signed-out notice (#2593)](https://github.com/NuvioMedia/NuvioMobile/pull/2593) @SK-Gits  
> - [Update Dutch (nl) strings and reorder Dutch in Settings (#2592)](https://github.com/NuvioMedia/NuvioMobile/pull/2592) @mronion212  
> 

## 0.6.13-beta — 2026-11-15

https://github.com/NuvioMedia/NuvioMobile/releases/tag/0.6.13-beta

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-0.6.13-full-release.ipa

> - [i18n: add French strings and align birth and death wording (#2664)](https://github.com/NuvioMedia/NuvioMobile/pull/2664) @SK-Gits  
> - [i18n(vi): update latest Vietnamese strings (#2622)](https://github.com/NuvioMedia/NuvioMobile/pull/2622) @blueocean2308  
> - [perf: smoother cold start and home on Android (#2652)](https://github.com/NuvioMedia/NuvioMobile/pull/2652) @skoruppa  
> - [fix(home): show hero only after its source catalogs load (#2651)](https://github.com/NuvioMedia/NuvioMobile/pull/2651) @skoruppa  
> - [feat(player): basic keyboard support (#2633)](https://github.com/NuvioMedia/NuvioMobile/pull/2633) @skoruppa  
> - [fix(cw): dismiss a next up show by its content id, as on TV (#2632)](https://github.com/NuvioMedia/NuvioMobile/pull/2632) @skoruppa  
> - [feat(cw): choose what selecting a Continue Watching item opens (#2630)](https://github.com/NuvioMedia/NuvioMobile/pull/2630) @skoruppa  
> - [Translation improvements and adjustments for Slovak language (#2625)](https://github.com/NuvioMedia/NuvioMobile/pull/2625) @mmsw91  
> - [i18n: add French strings for chapter title setting (#2621)](https://github.com/NuvioMedia/NuvioMobile/pull/2621) @SK-Gits  
> - [feat(player): fall back to the next matching source on failure (#2612)](https://github.com/NuvioMedia/NuvioMobile/pull/2612) @skoruppa  
> - [fix(player): show each start-up step on the loading screen, like NuvioTV (#2611)](https://github.com/NuvioMedia/NuvioMobile/pull/2611) @skoruppa  
> 

## 1.0.0 — 2026-11-15

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.0.0

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.0.0-full-release.ipa

> # Nuvio 1.0.0
> 
> Thank you to everyone who has contributed to the project, tested the betas, and supported us along the way.
> 
> This is the first stable release. It has the same features and fixes as 0.6.13-beta.
> 
> > [!NOTE]
> > On Android, choose **Stable** in **Settings → About → Update channel** for fewer updates and a more stable build. Choose **Beta** for frequent updates, with possible breaking changes. If you were already on a beta build, you stay on **Beta** until you switch.
> 

## 1.1.0-beta.1 — 2026-11-16

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.1

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.1-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - [feat(library): remember list and type, add genre, year and watched filters (#2681)](https://github.com/NuvioMedia/NuvioMobile/pull/2681) @skoruppa  
> - [fix(player): bottom controls pushed up on Android with gesture navigation (#2680)](https://github.com/NuvioMedia/NuvioMobile/pull/2680) @skoruppa  
> - [fix(debrid): match TorBox alternative-hash cache answers (#2679)](https://github.com/NuvioMedia/NuvioMobile/pull/2679) @WhiteGiso  
> - [i18n: use a regular space before the seconds unit (#2674)](https://github.com/NuvioMedia/NuvioMobile/pull/2674) @SK-Gits  
> - [feat(subtitles): add outline width and match the styled overlay to native renderers (#2669)](https://github.com/NuvioMedia/NuvioMobile/pull/2669) @skoruppa  
> - [i18n: add complete high-fidelity Brazilian Portuguese localization (#2668)](https://github.com/NuvioMedia/NuvioMobile/pull/2668) @jhojhocraazy  
> - [feat(l10n): add Ukrainian localization (#2665)](https://github.com/NuvioMedia/NuvioMobile/pull/2665) @insabon  
> - [feat(addons): support Stremio player and library tracking addons (#2660)](https://github.com/NuvioMedia/NuvioMobile/pull/2660) @skoruppa  
> - [fix(player): fall back from the next episode's auto-selected source (#2653)](https://github.com/NuvioMedia/NuvioMobile/pull/2653) @skoruppa  
> - [fix(ios): keep downloads out of iCloud and computer backups (#2650)](https://github.com/NuvioMedia/NuvioMobile/pull/2650) @vgyy4  
> - [i18n(he): update latest Hebrew strings (#2631)](https://github.com/NuvioMedia/NuvioMobile/pull/2631) @haveAnIssue  
> - [fix(ui): correct mixed RTL/LTR text in Search and Watch Party (#2563)](https://github.com/NuvioMedia/NuvioMobile/pull/2563) @i7xre  
> - [Add Simplified Chinese (zh) localization (#2499)](https://github.com/NuvioMedia/NuvioMobile/pull/2499) @JadeDouble  
> - [i18n(ur): translate new episode-shuffle resources (#2090)](https://github.com/NuvioMedia/NuvioMobile/pull/2090) @muzii9  
> 

## 1.1.0-beta.2 — 2026-11-18

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.2

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.2-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - e00392db feat(downloads): follow library custom poster setting @tapframe  
> - 2dcfbb9f fix(downloads): handle system back on the show page @tapframe  
> - ffe769fa feat(downloads): redesign downloads screen @tapframe  
> - [fix(cast): hide talk show guest appearances from filmography (#2704)](https://github.com/NuvioMedia/NuvioMobile/pull/2704) @skoruppa  
> - [fix(trakt): prevent unbounded library refresh queue (#2702)](https://github.com/NuvioMedia/NuvioMobile/pull/2702) @enricopro  
> - [fix(ratings): match external episode ratings to the addon's episode order (#2688)](https://github.com/NuvioMedia/NuvioMobile/pull/2688) @skoruppa  
> - [feat(servers): add Silo on its own API (#2659)](https://github.com/NuvioMedia/NuvioMobile/pull/2659) @ysosrs123  
> - [feat(servers): add Plex Media Server (#2658)](https://github.com/NuvioMedia/NuvioMobile/pull/2658) @ysosrs123  
> 

## 1.0.1 — 2026-11-21

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.0.1

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.0.1-full-release.ipa

> - c31c30e1 fix(player): ignore gesture insets for bottom controls on android @skoruppa  
> - 4baf886e fix(ios): keep downloads out of iCloud and computer backups @claude  
> - f81edc65 fix(debrid): match TorBox alternative-hash cache answers @WhiteGiso  
> - 103c5e07 fix(trakt): prevent unbounded library refresh queue @enricopro  
> 

## 1.1.0-beta.3 — 2026-11-24

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.3

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.3-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - 4f11b15f fix(i18n): add missing traditional chinese import @tapframe  
> - [feat(player): show a format badge for styled subtitles instead of the codec (#2750)](https://github.com/NuvioMedia/NuvioMobile/pull/2750) @skoruppa  
> - [Update Media3 common and extractor AARs with NuvioTV MKV, DTS, and AV M2TS fixes (#2747)](https://github.com/NuvioMedia/NuvioMobile/pull/2747) @halibiram  
> - [i18n: use lowercase mpv in French strings (#2737)](https://github.com/NuvioMedia/NuvioMobile/pull/2737) @SK-Gits  
> - [fix(ui): prevent Arabic title wrapping in the details hero (#2735)](https://github.com/NuvioMedia/NuvioMobile/pull/2735) @i7xre  
> - c5a73772 fix(android): mark wifi as optional @tapframe  
> - c31c30e1 fix(player): ignore gesture insets for bottom controls on android @skoruppa  
> - 4baf886e fix(ios): keep downloads out of iCloud and computer backups @claude  
> - f81edc65 fix(debrid): match TorBox alternative-hash cache answers @WhiteGiso  
> - 103c5e07 fix(trakt): prevent unbounded library refresh queue @enricopro  
> - [Update Hungarian translations- #2341 (#2689)](https://github.com/NuvioMedia/NuvioMobile/pull/2689) @emgeje  
> - [i18n(he): add values-iw so the Hebrew translation loads on Android (#2720)](https://github.com/NuvioMedia/NuvioMobile/pull/2720) @Yosi-Brown  
> - [i18n(vi): update translations for strings.xml and strings_servers.xml (#2683)](https://github.com/NuvioMedia/NuvioMobile/pull/2683) @blueocean2308  
> - [feat(player): show addon's subtitle label in the subtitle list (#2714)](https://github.com/NuvioMedia/NuvioMobile/pull/2714) @skoruppa  
> - [i18n: add missing French strings for downloads, servers and tracking (#2687)](https://github.com/NuvioMedia/NuvioMobile/pull/2687) @SK-Gits  
> - [fix(android): raise subtitle font size maximum to 60sp (#2709)](https://github.com/NuvioMedia/NuvioMobile/pull/2709) @Joe00011  
> - [Translation improvements and adjustments for Slovak language (#2707)](https://github.com/NuvioMedia/NuvioMobile/pull/2707) @mmsw91  
> - [feat(i18n): sync Turkish localization with latest additions (#2706)](https://github.com/NuvioMedia/NuvioMobile/pull/2706) @stuntsnakee  
> - [fix(servers): keep Jellyfin and Emby sign-ins separate per profile (#2705)](https://github.com/NuvioMedia/NuvioMobile/pull/2705) @skoruppa  
> - [i18n(zh): Add chinese translation (#1973)](https://github.com/NuvioMedia/NuvioMobile/pull/1973) @raymondlo88  
> - [Update strings to Title Case for consistency with Discovery Page (#2696)](https://github.com/NuvioMedia/NuvioMobile/pull/2696) @ZXXII  
> - [fix(addons): cap android addon text responses (#2490)](https://github.com/NuvioMedia/NuvioMobile/pull/2490) @Hemanth-Yarlagadda  
> - [fix: restore declared series type at JS plugin invocation (#2080)](https://github.com/NuvioMedia/NuvioMobile/pull/2080) @WhiteGiso  
> - [i18n(es): fix mistranslated brand names and terminology, translate missing strings (#2033)](https://github.com/NuvioMedia/NuvioMobile/pull/2033) @Mangel-CC  
> - [fix(addons): skip cloud sync for guest sessions (#1846)](https://github.com/NuvioMedia/NuvioMobile/pull/1846) @ofers  
> 

## 1.1.0-beta.4 — 2026-11-28

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.4

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.4-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - [feat(player): audio night mode on Android (#2809)](https://github.com/NuvioMedia/NuvioMobile/pull/2809) @kernexshadow  
> - [i18n: add French strings for audio sync and ASS styling, fix wording (#2783)](https://github.com/NuvioMedia/NuvioMobile/pull/2783) @SK-Gits  
> - [Add built-in Usenet sources on Android (#2725)](https://github.com/NuvioMedia/NuvioMobile/pull/2725) @kernexshadow  
> - de46440d fix(profiles): switch profiles behind a shared launch screen @tapframe  
> - [fix(ios): drop the libmpv option mpv does not have (#2803)](https://github.com/NuvioMedia/NuvioMobile/pull/2803) @WhiteGiso  
> - [i18n(vi): add audio_sync strings and update autosync toast + strings.xml (#2800)](https://github.com/NuvioMedia/NuvioMobile/pull/2800) @blueocean2308  
> - [fix(player): retry the ExoPlayer chapter read after a transient failure (#2799)](https://github.com/NuvioMedia/NuvioMobile/pull/2799) @kernexshadow  
> - [perf(subtitles): bump nuvio-libass to v0.0.15 (#2798)](https://github.com/NuvioMedia/NuvioMobile/pull/2798) @skoruppa  
> - [Update Hungarian translations (#2767)](https://github.com/NuvioMedia/NuvioMobile/pull/2767) @emgeje  
> - [i18n(el): sync the Greek locale with 1.1.0-beta.3 (downloads, Plex/Silo servers, playback fallback) (#2791)](https://github.com/NuvioMedia/NuvioMobile/pull/2791) @nosvasedis  
> - [feat(player): add audio-based subtitle sync fallback (#2732)](https://github.com/NuvioMedia/NuvioMobile/pull/2732) @DavidVamaiotu  
> - [Use shorter dates in Continue Watching and horizontal episode cards (#2782)](https://github.com/NuvioMedia/NuvioMobile/pull/2782) @skoruppa  
> - [Add a memory-only torrent cache option (#2781)](https://github.com/NuvioMedia/NuvioMobile/pull/2781) @skoruppa  
> - [perf(autosync): faster, more reliable embedded-subtitle sync across mobile (#2779)](https://github.com/NuvioMedia/NuvioMobile/pull/2779) @DavidVamaiotu  
> - [fix(debrid): match ampersand filename variants (#2768)](https://github.com/NuvioMedia/NuvioMobile/pull/2768) @ofers  
> - [perf(subtitles): render ASS with Laskco's libass fork (nuvio-libass v0.0.14) (#2764)](https://github.com/NuvioMedia/NuvioMobile/pull/2764) @skoruppa  
> - [fix(player): restore ASS styling and sizing (#2698)](https://github.com/NuvioMedia/NuvioMobile/pull/2698) @Laskco  
> - [fix(player): addon subtitles load when Nuvio's server is unreachable and auto-select when addons are slow (#2734)](https://github.com/NuvioMedia/NuvioMobile/pull/2734) @DavidVamaiotu  
> 

## 1.1.0-beta.5 — 2026-12-04

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.5

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.5-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - [feat(calendar): add episode calendar (#2889)](https://github.com/NuvioMedia/NuvioMobile/pull/2889) @tapframe  
> - [feat(calendar): port the TV calendar fixes and CW premieres (#2893)](https://github.com/NuvioMedia/NuvioMobile/pull/2893) @skoruppa  
> - [i18n: add French strings for still watching and addon order (#2882)](https://github.com/NuvioMedia/NuvioMobile/pull/2882) @SK-Gits  
> - [i18n(vi): update latest Vietnamese strings (#2879)](https://github.com/NuvioMedia/NuvioMobile/pull/2879) @blueocean2308  
> - [l10n: localize library sections and player labels (#2546)](https://github.com/NuvioMedia/NuvioMobile/pull/2546) @WhiteGiso  
> - [fix(player): retry playback requests with non-browser UA on 428/403 (#2813)](https://github.com/NuvioMedia/NuvioMobile/pull/2813) @halibiram  
> - [Cancel add-on refreshes safely on profile change (#2876)](https://github.com/NuvioMedia/NuvioMobile/pull/2876) @DAnaeto  
> - [Link Connected Services to the current FAQ (#2875)](https://github.com/NuvioMedia/NuvioMobile/pull/2875) @DAnaeto  
> - [fix(ci): match the screenshots heading the PR template check expects (#2874)](https://github.com/NuvioMedia/NuvioMobile/pull/2874) @skoruppa  
> - 228e1fab fix(subtitles): show device languages in the subtitle language list @tapframe  
> - 8da8f4fd refactor(subtitles): remove unused tap action from empty rail @tapframe  
> - [Restore immersive playback after closing Android player dialogs (#2867)](https://github.com/NuvioMedia/NuvioMobile/pull/2867) @DAnaeto  
> - [Preserve TMDB person IDs on addon cast cards (#2864)](https://github.com/NuvioMedia/NuvioMobile/pull/2864) @DAnaeto  
> - [i18n(pt-BR): consolidated pt-BR catalog from the fork (#2860)](https://github.com/NuvioMedia/NuvioMobile/pull/2860) @jhojhocraazy  
> - 617997e5 update compose @tapframe  
> - 5321f065 feat(settings): add gold app icon for supporters @tapframe  
> - 36b768c9 fix(profiles): apply the picked profile theme on tap @tapframe  
> - [feat(home): follow addons order and drag to reorder addons (#2851)](https://github.com/NuvioMedia/NuvioMobile/pull/2851) @skoruppa  
> - [Restore the original backdrop in Continue Watching manual playback (#2866)](https://github.com/NuvioMedia/NuvioMobile/pull/2866) @DAnaeto  
> - [Fix iOS download retry when HTTP 416 includes a response body (#2854)](https://github.com/NuvioMedia/NuvioMobile/pull/2854) @DAnaeto  
> - [Preserve subtitles embedded in addon stream responses (#2863)](https://github.com/NuvioMedia/NuvioMobile/pull/2863) @DAnaeto  
> - [i18n(it): translate missing Italian strings (#2850)](https://github.com/NuvioMedia/NuvioMobile/pull/2850) @WhiteGiso  
> - [feat(player): add "Are you still watching?" prompt for auto-play (#2206)](https://github.com/NuvioMedia/NuvioMobile/pull/2206) @kvnshroom  
> - [fix(subtitles): keep "show only preferred languages" from hiding every subtitle (#2849)](https://github.com/NuvioMedia/NuvioMobile/pull/2849) @skoruppa  
> - [i18n(vi): add usenet strings and update strings.xml (#2845)](https://github.com/NuvioMedia/NuvioMobile/pull/2845) @blueocean2308  
> - [i18n: add French strings for Usenet and night mode, apply corrections (#2816)](https://github.com/NuvioMedia/NuvioMobile/pull/2816) @SK-Gits  
> - [feat(addons): send Nuvio client identity (#2837)](https://github.com/NuvioMedia/NuvioMobile/pull/2837) @WhiteGiso  
> - [fix(player): follow the addon order for addon subtitles and keep the panel at the top (#2835)](https://github.com/NuvioMedia/NuvioMobile/pull/2835) @skoruppa  
> - [feat(streams): auto-play streams that are nuvio:// links (#2825)](https://github.com/NuvioMedia/NuvioMobile/pull/2825) @stefanosiano  
> - [Update Hungarian translations (#2819)](https://github.com/NuvioMedia/NuvioMobile/pull/2819) @emgeje  
> - [feat(player): play ClearKey DRM streams from add-on keys (Android and iOS) (#2802)](https://github.com/NuvioMedia/NuvioMobile/pull/2802) @WhiteGiso  
> - [fix(player): pick an addon subtitle that arrives after playback starts (#2676)](https://github.com/NuvioMedia/NuvioMobile/pull/2676) @sergihrs  
> - [perf(player): precompute language regex, alias sort, and label map (#2785)](https://github.com/NuvioMedia/NuvioMobile/pull/2785) @Niklaus1911  
> - [perf(streams): read byte units with stringResource in the size badge (#2786)](https://github.com/NuvioMedia/NuvioMobile/pull/2786) @Niklaus1911  
> - [Update Hebrew Strings to Beta 1.1.0 (3) (#2770)](https://github.com/NuvioMedia/NuvioMobile/pull/2770) @uHleaf  
> - [fix(ios): scope screen brightness to the inline player (#2775)](https://github.com/NuvioMedia/NuvioMobile/pull/2775) @WhiteGiso  
> - [fix(tests): let iosSimulatorArm64Test compile (#2769)](https://github.com/NuvioMedia/NuvioMobile/pull/2769) @WhiteGiso  
> - [i18n (pt-PT): Translation improvements and adding missing stringhs and files for Portuguese - Portugal language (#2690)](https://github.com/NuvioMedia/NuvioMobile/pull/2690) @affcosta7  
> - [fix(watch-progress): don't sync 0/0 progress for completions without a duration (#2480)](https://github.com/NuvioMedia/NuvioMobile/pull/2480) @zuko726  
> 

## 1.1.0-beta.6 — 2026-12-07

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.6

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.6-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - [i18n: add French strings for premieres and trailers (#2938)](https://github.com/NuvioMedia/NuvioMobile/pull/2938) @SK-Gits  
> - 2c7b813d use the compose calendar icons in the ios nav bar @tapframe  
> - [Update Hungarian translation (calendar, still watching, addon order) (#2910)](https://github.com/NuvioMedia/NuvioMobile/pull/2910) @emgeje  
> - b280b484 fix(ios): keep landscape content clear of the dynamic island @tapframe  
> - cf4d2bd4 fix(calendar): move the ios view toggle into the nav bar @tapframe  
> - [fix(debrid): stop false "link expired" on hint miss (#2915)](https://github.com/NuvioMedia/NuvioMobile/pull/2915) @rjshrjndrn  
> - [i18n(vi): update latest Vietnamese strings (#2918)](https://github.com/NuvioMedia/NuvioMobile/pull/2918) @blueocean2308  
> - e728f4e9 fix(calendar): keep pinned dates below the ios nav bar @tapframe  
> - c6e378b5 feat(calendar): add compact landscape layout for phones @tapframe  
> - d5e0e58a feat(calendar): add landscape and tablet layout @tapframe  
> - [fix(extractor): update media3 extractor for empty out-of-band tx3g cue fix (#2932)](https://github.com/NuvioMedia/NuvioMobile/pull/2932) @halibiram  
> - [i18n: align French punctuation and add calendar strings (#2909)](https://github.com/NuvioMedia/NuvioMobile/pull/2909) @SK-Gits  
> - [Add missing Slovak translations (#2931)](https://github.com/NuvioMedia/NuvioMobile/pull/2931) @mmsw91  
> - [feat(trailers): play addon trailer streams with direct urls (#2771)](https://github.com/NuvioMedia/NuvioMobile/pull/2771) @skoruppa  
> - [fix(player): preload next episode sources before the post-credits skip button (#2928)](https://github.com/NuvioMedia/NuvioMobile/pull/2928) @skoruppa  
> - [fix(reorder): keep the dragged row in place when rows collapse (#2927)](https://github.com/NuvioMedia/NuvioMobile/pull/2927) @skoruppa  
> - [fix(premieres): tighten premiere matching and add a premieres setting (#2926)](https://github.com/NuvioMedia/NuvioMobile/pull/2926) @skoruppa  
> - [fix: fall back to lower-priority meta addons when series metadata lacks episodes (#2925)](https://github.com/NuvioMedia/NuvioMobile/pull/2925) @mvanhorn  
> - [fix(i18n): add the missing Italian Calendar and settings strings (#2912)](https://github.com/NuvioMedia/NuvioMobile/pull/2912) @WhiteGiso  
> - [fix(android): prevent Arabic tab label clipping in the floating navigation bar (#2911)](https://github.com/NuvioMedia/NuvioMobile/pull/2911) @i7xre  
> - [fix(usenet): sync result ordering and same-name series checks with NuvioTV (#2916)](https://github.com/NuvioMedia/NuvioMobile/pull/2916) @kernexshadow  
> - [Update the Usenet engine to replace NNTP connections a provider cut (#2880)](https://github.com/NuvioMedia/NuvioMobile/pull/2880) @kernexshadow  
> - [fix(player): resume MDBList and Simkl movies on the stream's duration (#2902)](https://github.com/NuvioMedia/NuvioMobile/pull/2902) @kernexshadow  
> - [fix(addons): send the Nuvio identity on iOS (#2906)](https://github.com/NuvioMedia/NuvioMobile/pull/2906) @WhiteGiso  
> - [i18n(tr): complete Turkish translations for all resource files (#2898)](https://github.com/NuvioMedia/NuvioMobile/pull/2898) @halibiram  
> - [i18n(el): sync the Greek locale with 1.1.0-beta.5 (Usenet, audio sync, calendar, night mode, still watching) (#2897)](https://github.com/NuvioMedia/NuvioMobile/pull/2897) @nosvasedis  
> - [fix(player): resume inline video when the app returns before picture in picture starts (#2895)](https://github.com/NuvioMedia/NuvioMobile/pull/2895) @ram130  
> - [fix(player): fill the half-open Duo play tile like the brightness and volume tiles (#2892)](https://github.com/NuvioMedia/NuvioMobile/pull/2892) @ram130  
> - [Set brightness on the screen the player window is on (fix for iPhone Duo) (#2890)](https://github.com/NuvioMedia/NuvioMobile/pull/2890) @ram130  
> 

## 1.1.0-beta.7 — 2026-12-10

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.7

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.7-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - 33564e2a fix(ios): move the floating header library button to the native toolbar @tapframe  
> - [fix(downloads): download media server streams from the server's original file (#2944)](https://github.com/NuvioMedia/NuvioMobile/pull/2944) @skoruppa  
> - [feat(home): mark poster cards that are in the library (#2940)](https://github.com/NuvioMedia/NuvioMobile/pull/2940) @skoruppa  
> - [Built-in Usenet on iOS Full (#2872)](https://github.com/NuvioMedia/NuvioMobile/pull/2872) @kernexshadow  
> 

## 1.1.0-beta.8 — 2026-12-13

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.8

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.8-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - a44d11fc feat(app): add animated splash screen @tapframe  
> - [Download torrent streams for offline playback (#2945)](https://github.com/NuvioMedia/NuvioMobile/pull/2945) @skoruppa  
> - [i18n(pt-BR): consolidated pt-BR catalog from the fork (#2999)](https://github.com/NuvioMedia/NuvioMobile/pull/2999) @jhojhocraazy  
> - [i18n(vi): update latest Vietnamese strings (#3001)](https://github.com/NuvioMedia/NuvioMobile/pull/3001) @blueocean2308  
> - [i18n: add French strings for catalogs and last profile (#2997)](https://github.com/NuvioMedia/NuvioMobile/pull/2997) @SK-Gits  
> - [Update Hungarian translation (catalogs settings, remember last profile) (#2996)](https://github.com/NuvioMedia/NuvioMobile/pull/2996) @emgeje  
> - [fix(streams): match badge filters with the system regex engine on iOS (#2993)](https://github.com/NuvioMedia/NuvioMobile/pull/2993) @kernexshadow  
> - [fix(streams): show addon results before badge matching finishes (#2992)](https://github.com/NuvioMedia/NuvioMobile/pull/2992) @kernexshadow  
> - [i18n(pt-BR): consolidated pt-BR catalog from the fork (#2980)](https://github.com/NuvioMedia/NuvioMobile/pull/2980) @jhojhocraazy  
> - [fix(ios): update MPVKit for live DASH playback (#2983)](https://github.com/NuvioMedia/NuvioMobile/pull/2983) @WhiteGiso  
> - [fix(library): library badge on Simkl dropped titles and inside the library (#2973)](https://github.com/NuvioMedia/NuvioMobile/pull/2973) @skoruppa  
> - [feat(settings): move catalogs and collections to Content & Discovery (#2979)](https://github.com/NuvioMedia/NuvioMobile/pull/2979) @skoruppa  
> - [fix(home): use short air-date badge on Continue Watching poster cards (#2978)](https://github.com/NuvioMedia/NuvioMobile/pull/2978) @Alr67  
> - [l10n(ar): shorten profile tab label (#2977)](https://github.com/NuvioMedia/NuvioMobile/pull/2977) @i7xre  
> - b727960d raise ios release timeout @tapframe  
> - [fix(subtitles): correct RTL BiDi rendering, visual-order repair, and built-in track sessions (#2949)](https://github.com/NuvioMedia/NuvioMobile/pull/2949) @halibiram  
> - [i18n(vi): update strings.xml and strings_usenet.xml (#2970)](https://github.com/NuvioMedia/NuvioMobile/pull/2970) @blueocean2308  
> - [fix(player): resume without showing the first frame on Android (#2968)](https://github.com/NuvioMedia/NuvioMobile/pull/2968) @skoruppa  
> - [fix(details): preserve Back when reopening the current movie (#2967)](https://github.com/NuvioMedia/NuvioMobile/pull/2967) @DAnaeto  
> - [fix(profiles): remember the last profile when it is locked (#2966)](https://github.com/NuvioMedia/NuvioMobile/pull/2966) @mvanhorn  
> - [fix(autosync): don't reject exact-match subtitles on dense MKVs without cue durations (#2960)](https://github.com/NuvioMedia/NuvioMobile/pull/2960) @DavidVamaiotu  
> - [i18n: add French strings for library badge and Usenet license (#2959)](https://github.com/NuvioMedia/NuvioMobile/pull/2959) @SK-Gits  
> - [Update Hungarian translation (library badge, iOS Usenet license) (#2958)](https://github.com/NuvioMedia/NuvioMobile/pull/2958) @emgeje  
> - [i18n(zh): Update Traditional Chinese Transcription (#2957)](https://github.com/NuvioMedia/NuvioMobile/pull/2957) @raymondlo88  
> - [Make episodic behaviour consistent across content types (#2952)](https://github.com/NuvioMedia/NuvioMobile/pull/2952) @stefanosiano  
> - [fix(player): ignore outro timestamps that start after the end of the file (#2947)](https://github.com/NuvioMedia/NuvioMobile/pull/2947) @skoruppa  
> - [Use the font's line height in text subtitles (#2946)](https://github.com/NuvioMedia/NuvioMobile/pull/2946) @skoruppa  
> - [perf(subtitles): bump nuvio-libass to v0.0.17 (#2943)](https://github.com/NuvioMedia/NuvioMobile/pull/2943) @skoruppa  
> - [Focus the tapped Next Up episode in Details (#2886)](https://github.com/NuvioMedia/NuvioMobile/pull/2886) @DAnaeto  
> - [fix(details): load episode ratings straight from SeriesGraph (#2884)](https://github.com/NuvioMedia/NuvioMobile/pull/2884) @skoruppa  
> - [Prevent primary profile overwrite after a failed profile read (#2856)](https://github.com/NuvioMedia/NuvioMobile/pull/2856) @DAnaeto  
> - [Prevent incomplete resumed iOS downloads from completing (#2855)](https://github.com/NuvioMedia/NuvioMobile/pull/2855) @DAnaeto  
> - [fix(sync): push setting changes that land in storage after their state (#2838)](https://github.com/NuvioMedia/NuvioMobile/pull/2838) @skoruppa  
> - [fix(details): keep RTL synopsis toggle in bounds with both arrows (#2087)](https://github.com/NuvioMedia/NuvioMobile/pull/2087) @muzii9  
> 

## 1.1.0-beta.9 — 2026-12-16

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.9

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.9-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - f60d4fe29 fix(app): play the splash animation with every theme @skoruppa  
> - [fix(player): match the skip button to TV (#3041)](https://github.com/NuvioMedia/NuvioMobile/pull/3041) @skoruppa  
> - [fix(android): restore the transparent status bar after the splash screen exits (#3046)](https://github.com/NuvioMedia/NuvioMobile/pull/3046) @skoruppa  
> - aaceeca8f fix(watching): preserve resume when watched completion is behind resume position @ofers  
> - [feat(simkl): Simkl rewatches with TV parity (builds on #1881) (#2844)](https://github.com/NuvioMedia/NuvioMobile/pull/2844) @skoruppa  
> - [i18n(pt-BR): consolidated pt-BR catalog from the fork (#3035)](https://github.com/NuvioMedia/NuvioMobile/pull/3035) @jhojhocraazy  
> - [fix(subtitles): load external ASS subtitles into libass without reloading the video (#3043)](https://github.com/NuvioMedia/NuvioMobile/pull/3043) @skoruppa  
> - [fix(subtitles): keep imported font selected across devices (#3039)](https://github.com/NuvioMedia/NuvioMobile/pull/3039) @WhiteGiso  
> - [Rebuild Trakt sync on the snapshot engine (#2961)](https://github.com/NuvioMedia/NuvioMobile/pull/2961) @skoruppa  
> - [i18n: add French strings for torrents, profile creation and brightness (#3008)](https://github.com/NuvioMedia/NuvioMobile/pull/3008) @SK-Gits  
> - [i18n(vi): update latest Vietnamese strings (#3028)](https://github.com/NuvioMedia/NuvioMobile/pull/3028) @blueocean2308  
> - [i18n(ru): complete and unify Russian localization (#3025)](https://github.com/NuvioMedia/NuvioMobile/pull/3025) @sloopsargyle  
> - [Update Hungarian translation (remember brightness, profile creation, torrent downloads) (#3022)](https://github.com/NuvioMedia/NuvioMobile/pull/3022) @emgeje  
> - [feat(library): add library statuses (#3021)](https://github.com/NuvioMedia/NuvioMobile/pull/3021) @tapframe  
> - [perf(audio-sync): huge improvement to speech-activity reliability (#3009)](https://github.com/NuvioMedia/NuvioMobile/pull/3009) @DavidVamaiotu  
> - 95733ceef fix(issues): label reports and ask for crash logs before closing @tapframe  
> - fe8a16033 fix(ratings): size provider logos for each screen density @tapframe  
> - e10c7efed feat(player): add an opt-in setting to remember brightness @tapframe  
> - [feat(mdblist): allow reordering external rating providers (#3007)](https://github.com/NuvioMedia/NuvioMobile/pull/3007) @halibiram  
> - [feat(formatting): optionally format built-in Usenet and media server results with the stream templates (#2963)](https://github.com/NuvioMedia/NuvioMobile/pull/2963) @kernexshadow  
> 

## 1.1.0-beta.10 — 2026-12-21

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.10

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.10-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - c4c2b2475 remove the view details button from the home hero @tapframe  
> - [i18n(pt-BR): consolidated pt-BR catalog from the fork (#3081)](https://github.com/NuvioMedia/NuvioMobile/pull/3081) @jhojhocraazy  
> - [feat(mdblist): send the completion threshold with scrobbles (#3055)](https://github.com/NuvioMedia/NuvioMobile/pull/3055) @skoruppa  
> - [fix(mdblist): drop paused playback when marking items watched (#3073)](https://github.com/NuvioMedia/NuvioMobile/pull/3073) @skoruppa  
> - [fix(subtitles): fix external add-on ASS sync, duplicates and visibility (#3068)](https://github.com/NuvioMedia/NuvioMobile/pull/3068) @kernexshadow  
> - [i18n(it): add missing Italian strings (#3070)](https://github.com/NuvioMedia/NuvioMobile/pull/3070) @WhiteGiso  
> - [fix(home): honor showInHome and required extras for home catalogs (#3069)](https://github.com/NuvioMedia/NuvioMobile/pull/3069) @Niklaus1911  
> - [i18n(pt-BR): consolidated pt-BR catalog from the fork (#3063)](https://github.com/NuvioMedia/NuvioMobile/pull/3063) @jhojhocraazy  
> - [fix(calendar): leave out dropped and paused series of the Nuvio library (#3061)](https://github.com/NuvioMedia/NuvioMobile/pull/3061) @skoruppa  
> - [i18n: add French strings for rewatch tracking and library statuses (#3047)](https://github.com/NuvioMedia/NuvioMobile/pull/3047) @SK-Gits  
> - [i18n(el): sync the Greek locale with 1.1.0-beta.9 (rewatch tracking, library badge, catalogs, formatter) (#3059)](https://github.com/NuvioMedia/NuvioMobile/pull/3059) @nosvasedis  
> - [Update Hungarian translation (Simkl rewatch tracking, formatter preset, rating order) (#3056)](https://github.com/NuvioMedia/NuvioMobile/pull/3056) @emgeje  
> - [i18n(vi): update strings, mdblist, ratings, and usenet (#3054)](https://github.com/NuvioMedia/NuvioMobile/pull/3054) @blueocean2308  
> - [fix: Preserve scraper logos on plugin streams (#3053)](https://github.com/NuvioMedia/NuvioMobile/pull/3053) @WhiteGiso  
> - [fix(mdblist): do not use the show runtime as the episode duration (#3051)](https://github.com/NuvioMedia/NuvioMobile/pull/3051) @skoruppa  
> - [feat(player): subtitle sync panel and subtitle toggle on the subtitles button (#2969)](https://github.com/NuvioMedia/NuvioMobile/pull/2969) @skoruppa  
> 

## 1.1.0-beta.11 — 2026-12-25

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.11

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.11-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - [fix(i18n): localize trailer category labels in media details (#3131)](https://github.com/NuvioMedia/NuvioMobile/pull/3131) @maximesourdin  
> - [Fix #3158: Remove Debrid API keys at sign-out (#3166)](https://github.com/NuvioMedia/NuvioMobile/pull/3166) @DAnaeto  
> - [Reload Debrid settings and clear the cloud library when the profile changes (#3153)](https://github.com/NuvioMedia/NuvioMobile/pull/3153) @DAnaeto  
> - [Keep the next profile's plugins when a refresh is cancelled by a profile switch (#3149)](https://github.com/NuvioMedia/NuvioMobile/pull/3149) @DAnaeto  
> - [Do not crash on unexpected plugin settings layouts (#3156)](https://github.com/NuvioMedia/NuvioMobile/pull/3156) @DAnaeto  
> - [Fix #3106: Limit the QuickJS stack on iOS so plugin recursion cannot crash the app (#3138)](https://github.com/NuvioMedia/NuvioMobile/pull/3138) @DAnaeto  
> - [fix(profiles): show the primary profile on new accounts (#3134)](https://github.com/NuvioMedia/NuvioMobile/pull/3134) @vinayworks666  
> - [i18n(vi): add subtitle sync strings to autosync_toast_strings (#3128)](https://github.com/NuvioMedia/NuvioMobile/pull/3128) @blueocean2308  
> - [fix(player): stop at the real position when the stream dies mid-way (#3124)](https://github.com/NuvioMedia/NuvioMobile/pull/3124) @kernexshadow  
> - [fix(ios): stop the vo thread from changing the video layer (#3123)](https://github.com/NuvioMedia/NuvioMobile/pull/3123) @Larson-Logan  
> - [fix(player): play a video file served at a playlist address (#3122)](https://github.com/NuvioMedia/NuvioMobile/pull/3122) @joaotolovi  
> - [feat(trailers): show addon trailer descriptions on trailer cards (#3116)](https://github.com/NuvioMedia/NuvioMobile/pull/3116) @skoruppa  
> - [fix(watch-progress): keep the credits marker when applying synced progress (#3115)](https://github.com/NuvioMedia/NuvioMobile/pull/3115) @ibrahim-iqbal  
> - [fix(trakt): download only the watchlist or lists that changed (#3114)](https://github.com/NuvioMedia/NuvioMobile/pull/3114) @skoruppa  
> - [fix(trackers): stop clearing and re-adding watched episodes (#3112)](https://github.com/NuvioMedia/NuvioMobile/pull/3112) @skoruppa  
> - [fix(player): show the next episode card after a short credits tail (#3111)](https://github.com/NuvioMedia/NuvioMobile/pull/3111) @skoruppa  
> - [Send NuvioMobile as the User-Agent (#3110)](https://github.com/NuvioMedia/NuvioMobile/pull/3110) @skoruppa  
> - [Add Slovenian translation (#3097)](https://github.com/NuvioMedia/NuvioMobile/pull/3097) @klemenko1  
> - [fix(simkl): read the anime watched fallback only while Simkl is the watch source (#3108)](https://github.com/NuvioMedia/NuvioMobile/pull/3108) @skoruppa  
> - [i18n(pt-BR): consolidated pt-BR catalog from the fork (#3107)](https://github.com/NuvioMedia/NuvioMobile/pull/3107) @jhojhocraazy  
> - [fix(streams): open the stream actions on long press for media server streams (#3105)](https://github.com/NuvioMedia/NuvioMobile/pull/3105) @skoruppa  
> - [fix(player): match numbered opening and ending chapters and longer end credits (#3104)](https://github.com/NuvioMedia/NuvioMobile/pull/3104) @skoruppa  
> - [i18n: add French strings for subtitle sync panel and subtitle toggle (#3103)](https://github.com/NuvioMedia/NuvioMobile/pull/3103) @SK-Gits  
> - [Update Hungarian translation (subtitle sync panel) (#3093)](https://github.com/NuvioMedia/NuvioMobile/pull/3093) @emgeje  
> - [feat(player): let the addon of the current episode supply the next one first (#3048)](https://github.com/NuvioMedia/NuvioMobile/pull/3048) @skoruppa  
> 

## 1.1.0-beta.12 — 2026-12-26

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.12

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.12-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - d78165bae fix(autosync): align sparse subtitles to exact cue starts @tapframe  
> - 3e0e30186 fix(ios): use the shared cue search and rename the Usenet test @tapframe  
> - [Fix #3192: Keep the audio track when an ASS subtitle rebuilds the player (#3193)](https://github.com/NuvioMedia/NuvioMobile/pull/3193) @DAnaeto  
> - bb4099922 fix(addons): merge local edits with the latest server list @tapframe  
> - [fix(player): do not read any video file served at a playlist address whole (#3180)](https://github.com/NuvioMedia/NuvioMobile/pull/3180) @skoruppa  
> - [fix(profiles): say why the PIN could not be checked in the profile switcher (#3173)](https://github.com/NuvioMedia/NuvioMobile/pull/3173) @vinayworks666  
> - [Fix #3162: Look up skip times again after a failed request (#3171)](https://github.com/NuvioMedia/NuvioMobile/pull/3171) @DAnaeto  
> - [Keep the resume position when the source changes before playback starts (#3151)](https://github.com/NuvioMedia/NuvioMobile/pull/3151) @DAnaeto  
> - [Stop requesting a failed next page without end in folders and comments (#3152)](https://github.com/NuvioMedia/NuvioMobile/pull/3152) @DAnaeto  
> - [Accept add-on manifests with null behaviorHints (#3157)](https://github.com/NuvioMedia/NuvioMobile/pull/3157) @DAnaeto  
> - [fix(player): unlock the rotation after Android restarted the app (#3136)](https://github.com/NuvioMedia/NuvioMobile/pull/3136) @vinayworks666  
> - [fix(trakt): honor Retry-After on activity checks (#3101)](https://github.com/NuvioMedia/NuvioMobile/pull/3101) @Niklaus1911  
> - [feat(autosync): faster embedded subtitle sync, cut recovery, and audio sync resume fixes (#3026)](https://github.com/NuvioMedia/NuvioMobile/pull/3026) @DavidVamaiotu  
> - [feat(usenet): per-indexer search modes, filters, sort priority and result labels (#3044)](https://github.com/NuvioMedia/NuvioMobile/pull/3044) @kernexshadow  
> 

## 1.1.0-beta.13 — 2026-12-29

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0-beta.13

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-beta.13-full-release.ipa

> > [!IMPORTANT]
> > **Beta builds are for testing purposes and may contain bugs, regressions, or unexpected issues.** If you prefer a reliable experience, we recommend staying on the **Stable** channel.
> 
> - e8dc38deb match detail action icons @tapframe  
> - [Update Spanish mobile translations (#3238)](https://github.com/NuvioMedia/NuvioMobile/pull/3238) @IberianSoldierPC  
> - [i18n(pt-BR): consolidated pt-BR catalog from the fork (#3240)](https://github.com/NuvioMedia/NuvioMobile/pull/3240) @jhojhocraazy  
> - [i18n: add French strings for Usenet filters and partial sync status (#3210)](https://github.com/NuvioMedia/NuvioMobile/pull/3210) @SK-Gits  
> - [Fix #3199: Keep the subtitle when switching to other decoders (#3207)](https://github.com/NuvioMedia/NuvioMobile/pull/3207) @DAnaeto  
> - [Fix #3198: Apply an audio track picked while the video loads (#3206)](https://github.com/NuvioMedia/NuvioMobile/pull/3206) @DAnaeto  
> - [Fix #3197: Select an add-on ASS subtitle despite a preferred language (#3205)](https://github.com/NuvioMedia/NuvioMobile/pull/3205) @DAnaeto  
> - [Fix #3196: Restore the right one of several matching audio tracks (#3204)](https://github.com/NuvioMedia/NuvioMobile/pull/3204) @DAnaeto  
> - [Fix #3195: Keep the position when an ASS subtitle rebuilds the player (#3203)](https://github.com/NuvioMedia/NuvioMobile/pull/3203) @DAnaeto  
> - [i18n(vi): update usenet strings and autosync toast (#3200)](https://github.com/NuvioMedia/NuvioMobile/pull/3200) @blueocean2308  
> 

## 1.1.0 — 2026-12-31

https://github.com/NuvioMedia/NuvioMobile/releases/tag/1.1.0

Assets: androidApp-full-arm64-v8a-release.apk, androidApp-full-armeabi-v7a-release.apk, androidApp-full-x86-release.apk, androidApp-full-x86_64-release.apk, nuvio-1.1.0-full-release.ipa

> # Nuvio 1.1.0
> 
> Thank you to everyone who has contributed to the project, tested the betas, and supported us along the way.
> 
> > [!NOTE]
> > On Android, choose **Stable** in **Settings → About → Update channel** for fewer updates and a more stable build. Choose **Beta** for frequent updates, with possible breaking changes. If you were already on a beta build, you stay on **Beta** until you switch.
> >
> > On iOS, choose the [stable or beta source](https://github.com/NuvioMedia/NuvioMobile#get-nuvio-mobile) in AltStore or SideStore.
> 
> ## What's new
> 
> ### Episode calendar
> - See when new episodes air for shows you watch or have in your library. Switch between Agenda and Month views, with layouts for tablets and phones in landscape (@tapframe)
> - Calendar marks season premieres and hides shows marked On Hold or Dropped (@skoruppa)
> - Episode release alerts now follow the schedule in Calendar (@tapframe)
> - Continue Watching can show premieres of new series in your library, with shorter air dates on poster cards (@skoruppa, @Alr67)
> 
> ### Library and tracking
> - Organize your Nuvio library by Watching, Plan to Watch, On Hold, Completed, or Dropped. Statuses update as you watch and sync across devices (@tapframe)
> - Filter by genre, year, and watched status. The library remembers the last list and content type you chose for each profile (@skoruppa)
> - Manage lists from the poster menu and see which titles you've saved with the optional **In library** badge (@tapframe, @skoruppa)
> - Track rewatches with Simkl PRO or VIP and pick up a rewatch from Continue Watching (@Judzim, @skoruppa)
> - Set the watched threshold for Simkl and MDBList. End credits markers take priority when available (@Judzim, @skoruppa)
> - Trakt now keeps a local copy of each profile's library, refreshes only changed lists, and has a **Sync now** button (@skoruppa)
> - Support for Stremio tracking add-ons, with a prompt before sharing your playback and library activity (@skoruppa)
> 
> ### Downloads
> - Redesigned Downloads with transfer speeds, watched episode counts, and controls to pause or resume all downloads (@tapframe)
> - Download torrent streams for offline playback. Files from the same torrent queue up and download one at a time (@skoruppa)
> - Long-press a media server stream and choose **Download file** to save the original file from your server (@skoruppa)
> - Fixed retries on iOS and stopped incomplete downloads from showing as finished (@DAnaeto)
> 
> ### Plex and Silo
> - Connect Plex Media Server or Silo to browse, search, and play your library on Android and iOS (@ysosrs123)
> - Choose a Plex Home user or Silo profile, resume playback, and sync watched status with your server (@ysosrs123)
> - Signing in to Jellyfin or Emby on one profile no longer signs you out of another (@skoruppa)
> 
> ### Built-in Usenet
> - Add your own NNTP providers and Newznab indexers under **Settings → Integrations → Usenet** (@kernexshadow)
> - Choose how each indexer searches and labels results. Filter and sort by quality, size, and language (@kernexshadow)
> - Automatic Usenet fallback can try another release and keep your place if a stream fails (@kernexshadow)
> - Test providers and tune connection counts on Android (@kernexshadow)
> 
> ## Player
> - Turn on **Are you still watching?** to pause after two to six auto-played episodes (@kvnshroom)
> - With **Prefer Binge Group** on, auto-play checks the current add-on first for the next episode. Source fallback now works between episodes too (@skoruppa)
> - Night Mode in ExoPlayer on Android makes dialogue and quiet sounds easier to hear at low volume (@kernexshadow)
> - Remember your player brightness between sessions. On iOS, Picture in Picture restores the screen's original brightness (@tapframe, @WhiteGiso)
> - Memory-only cache for torrent streaming (@skoruppa)
> - Play ClearKey streams from add-ons on Android and iOS (@WhiteGiso)
> - Better detection of opening and ending chapters. Next episode sources start loading before you skip to a post-credits scene (@skoruppa)
> - If a stream cuts out halfway through an episode, the player saves your place and leaves the episode unwatched (@kernexshadow, @DAnaeto)
> 
> ## Subtitles
> - Turn on **Sync subtitles to audio** to line up add-on subtitles with dialogue when AutoSync can't use an embedded track (@DavidVamaiotu, @skoruppa)
> - Faster AutoSync with better timing across different cuts, recaps, and inserted scenes (@DavidVamaiotu, @tapframe)
> - With AutoSync on, long-press the selected add-on subtitle to see timing adjustments, change the sync source, or turn sync off for that track (@skoruppa)
> - Long-press the subtitles button to turn subtitles off or back on (@skoruppa)
> - Adjust outline width, set a separate style for ASS/SSA subtitles, and use font sizes up to 60 sp on Android (@skoruppa, @Laskco, @Joe00011)
> - Fixed missing or duplicate ASS subtitles (@kernexshadow, @DAnaeto)
> - The player can select your preferred subtitle even when the add-on responds after playback starts (@DavidVamaiotu, @sergihrs, @skoruppa)
> 
> ## Home, details, and streams
> - New launch animation that matches your app icon, plus a Gold icon for supporters (@tapframe, @skoruppa)
> - Drag to reorder add-ons and let Home catalogs follow your add-on order (@skoruppa)
> - When you open Details from Next Up, the episode you tapped is already selected (@DAnaeto)
> - Play trailers from direct add-on links and read descriptions on trailer cards (@skoruppa)
> - Reorder external rating providers and see episode ratings in the order your add-on uses (@halibiram, @skoruppa)
> - Use stream formatting templates for built-in Usenet and media server results (@kernexshadow)
> 
> ## Performance and fixes
> - Stream results appear before the app finishes matching badges (@kernexshadow)
> - Fixed resume positions for Simkl and MDBList movies when the stream length differs from the listed runtime (@kernexshadow)
> - Switching decoders keeps your selected subtitle. Loading ASS subtitles preserves your audio track and playback position (@DAnaeto)
> - Fixed live DASH streams jumping back on iOS and a crash when switching episodes or leaving the player (@WhiteGiso, @Larson-Logan)
> - Fixed landscape content overlapping the Dynamic Island on iPhone (@tapframe)
> - Playback resumes if you return to the app before Picture in Picture starts (@ram130)
> - Switching profiles now loads the correct debrid settings, cloud library, and plugins. Signing out clears saved debrid API keys (@DAnaeto, @tapframe)
> - Fewer false “link expired” errors when a debrid provider changes a file name (@rjshrjndrn, @ofers)
> - Fixed playback when a playlist link points directly to a video file (@joaotolovi, @skoruppa)
> - Fixed missing episodes when the first add-on returns a show without an episode list (@mvanhorn)
> 
> ## Changes to know about
> - **Catalogs** and **Collections** moved to **Settings → Content & Discovery**.
> - The **View Details** button on Home was removed. Tap the banner to open the title.
> - The full Android and iOS builds attached here include built-in Usenet and torrent downloads. Turn on **P2P Streaming** to download torrents.
> 
> ## Localization
> - Added Slovenian, Ukrainian, Simplified Chinese, and Traditional Chinese (@klemenko1, @insabon, @JadeDouble, @raymondlo88, @tapframe)
> - Fixed Hebrew translations failing to load on Android, clipped Arabic text, and right-to-left text in Search, Watch Party, and subtitles (@Yosi-Brown, @i7xre, @muzii9, @halibiram)
> - Translated trailer categories, library filters, and more player controls (@maximesourdin, @WhiteGiso, @skoruppa)
> - Updated French, Greek, Hebrew, Hungarian, Italian, Polish, Portuguese, Portuguese (Brazil), Russian, Slovak, Spanish, Turkish, Urdu, and Vietnamese translations (@SK-Gits, @nosvasedis, @haveAnIssue, @uHleaf, @emgeje, @WhiteGiso, @skoruppa, @affcosta7, @jhojhocraazy, @sloopsargyle, @mmsw91, @Mangel-CC, @IberianSoldierPC, @halibiram, @stuntsnakee, @muzii9, @blueocean2308)
> 
