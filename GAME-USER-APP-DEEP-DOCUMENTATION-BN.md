# Game User App Deep Documentation

## 1. Document Purpose

Ei document-er goal holo `LupLiveas` Android user app-er moddhe game integration system-ta deep bhabe explain kora. Sudhu UI theke game open hoy eta na, borong full system-ta:

- user app theke game launch flow
- admin panel theke game control
- external/internal game service architecture
- wallet, diamond, house pool, history flow
- deploy/domain/config wiring
- current limitations and risks

Ei document-ta codebase analysis-er upor base kore toiri.

---

## 2. High-Level Architecture

Game system-ta ekta single module na. Eta 5 ta layer-e divide kora jay:

1. `LupLiveas` Android app  
   User-facing launcher and WebView container

2. `admin/backend`  
   Central config, user validation, game exposure, wallet adjustment, house monitoring

3. `admin/frontend`  
   Admin UI jekhane game list, links, active status, history, reset action manage hoy

4. Dedicated game services  
   - `teenpatti`
   - `roulettecasino`
   - `ferrywheel`

5. Shared data layer  
   MongoDB collections for user, wallet, settings, game history, admin pool

Short version:

`Android app` game run kore na, game open kore.  
`Admin backend` decide kore kon game dakhabe ar user-ke allow korbe kina.  
`Game servers` actual bet/result/payout handle kore.  
`MongoDB` holo shared source of truth.

---

## 3. Repository Map

### User App

- `LupLiveas/app`

### Admin

- `admin/backend`
- `admin/frontend`

### Game Services

- `teenpatti`
- `roulettecasino`
- `ferrywheel`

### Deploy / Ops

- `deploy`

---

## 4. User App Scope

### 4.1 Android app-er real responsibility

Android app-er moddhe kono native casino engine nai. App-er kaaj holo:

- game list fetch kora
- user click receive kora
- proper bottom sheet/dialog open kora
- WebView-te URL load kora
- user identity pass kora
- game close hole coin update trigger kora

Mane app-ta gameplay engine na, integration shell.

### 4.2 Game kon screen theke open hoy

Game icon live-related screen-gula theke open hoy:

- Host audio live
- Watch audio live
- Host PK live
- Fake watch live

Ei screen-gulate `imgGame` click korle game list open hoy.

### 4.3 Main app game entry files

- `LupLiveas/app/src/main/java/com/live/luplive/live/activity/HostLiveAudioActivity.java`
- `LupLiveas/app/src/main/java/com/live/luplive/live/activity/WatchAudioLiveActivity.java`
- `LupLiveas/app/src/main/java/com/live/luplive/live/activity/HostPKLiveActivity.java`
- `LupLiveas/app/src/main/java/com/live/luplive/fake/activity/FakeWatchLiveActivity.java`
- `LupLiveas/app/src/main/java/com/live/luplive/live/bottomsheet/BottomSheetGameList.java`
- `LupLiveas/app/src/main/java/com/live/luplive/live/adapter/GameListAdapter.java`

---

## 5. Game Discovery Flow In Android App

### 5.1 Source 1: Built-in games from settings

App settings endpoint theke `game[]` array ney. Ei data `SessionManager`-e cache hoy.

Game item-er main fields:

- `id`
- `name`
- `image`
- `link`
- `minWinPercent`
- `maxWinPercent`
- `isActive`

Relevant files:

- `LupLiveas/app/src/main/java/com/live/luplive/profile/modelclass/SettingRoot.java`
- `LupLiveas/app/src/main/java/com/live/luplive/SessionManager.java`
- `LupLiveas/app/src/main/java/com/live/luplive/retrofit/RetrofitService.java`

### 5.2 Source 2: External games from backend

App `GET user/games` call kore external games fetch kore.

Current code onujayi external game response-e Lucky Fruit-er moto provider info ashe:

- `curl`
- `token`
- `integration_mode`
- `games_api`
- `user_integration_api`
- `wallet_api`
- `verify_api`
- `history_api`

External games list built-in games-er sathe merge hoy `BottomSheetGameList.java`-te.

### 5.3 Bottom sheet list behavior

`BottomSheetGameList.java` flow:

1. SessionManager theke cached game list ney
2. RecyclerView-te render kore
3. Backend theke external games call kore
4. External games list-e append kore
5. Item click hole caller activity-ke callback dey

Important observation:

- External games-er jonno fallback image use hocche
- List merge runtime-e hocche, static na

---

## 6. Game Launch Flow In Android

Game click korar por app name/type onujayi 3 rokom launcher use kore:

### 6.1 Teen Patti launcher

- `BottomSheetGameTeenPatti.java`

Behavior:

- bottom sheet open hoy
- WebView-te Teen Patti URL load hoy
- usually `?id=<userId>` append kora hoy

### 6.2 Casino launcher

- `BottomSheetGameCasino.java`

Behavior:

- Casino-type game-er jonno separate bottom sheet
- WebView-te game URL load hoy with user id

### 6.3 Generic / external launcher

- `DialogGame.java`

Eta sobcheye important integration file.

`DialogGame.java` ki kore:

- game dialog size set kore
- WebView configure kore
- JavaScript, DOM storage, DB storage enable kore
- mixed content allow kore
- third-party cookies allow kore
- external game hole validation API call kore
- validation success hole token + userid diye URL load kore
- fail hole dialog close kore

### 6.4 Internal vs external URL rules

#### Normal game

`gameUrl + "?id=" + userId`

#### External integrated game

Flow:

1. `POST user/user-integration`
2. request body-te token + userid + username + avatar + balance
3. backend success dile URL-te `userid` + `token` append
4. tarpor WebView load

Current code-te external special-case domains:

- `lucky-fruit.vercel.app`
- `funint.site`

### 6.5 WebView interception behavior

`DialogGame.java`-te `SafeWebViewClient` ache. Eta kichu external intro API intercept kore local success response return korte pare. Eta specific integration workaround.

Mane kichu external provider-ke app-side theke compatibility patch deya hocche.

---

## 7. End-To-End User Flow

Nicher flow-ta actual behavior bujhar jonno important:

1. App start hoy
2. App `/setting` call kore global config ney
3. Game list SessionManager-e cache hoy
4. User live room / audio room / PK room-e dhuke
5. User `imgGame` click kore
6. `BottomSheetGameList` open hoy
7. Built-in + external games ekshathe show hoy
8. User ekta game select kore
9. App decide kore kon launcher use hobe
10. WebView-te URL load hoy
11. User game kheley
12. Game close hole app `USER_COIN_UPDATE` type socket/balance refresh trigger kore

Most important point:

User app-er dik theke game ekta embedded web product.

---

## 8. Admin Control Plane

Admin system game integration-er central brain.

### 8.1 Admin backend ki control kore

Admin backend theke:

- game add kora jay
- game delete kora jay
- game update kora jay
- game active/inactive toggle kora jay
- game URL change kora jay
- min/max win percent change kora jay
- external game discovery expose kora jay
- user external game entry validate kora jay
- user wallet manually adjust kora jay
- game block apply kora jay
- house pool reset/monitor kora jay

### 8.2 Relevant admin backend files

- `admin/backend/server/setting/setting.controller.js`
- `admin/backend/server/setting/setting.model.js`
- `admin/backend/server/user/user.controller.js`
- `admin/backend/server/gameAdminCoin/gameAdminCoin.model.js`
- `admin/backend/server/gameAdminCoin/gameAdminCoin.controller.js`

### 8.3 Setting-based game configuration

`setting.controller.js` onujayi each game setting-er moddhe thake:

- `name`
- `image`
- `link`
- `minWinPercent`
- `maxWinPercent`
- `isActive`

Admin jokhon game add/update kore, sheta settings collection-e save hoy ar setting snapshot/file-o update hoy.

Tar mane production-e game availability dynamic.

### 8.4 External game exposure

`user.controller.js`-e `getExternalGames()` current external provider list return kore.

Ei layer-ta Android app-ke bole:

- kon external game ache
- kon token lagbe
- verify / wallet / history kon endpoint

### 8.5 External game user validation

`userIntegration()` ki kore:

1. token check kore
2. `userid` diye user khuje
3. user block/gameBlock check kore
4. success hole sanitized user payload return kore

Eta external game access control gate.

### 8.6 User wallet manual adjustment

Admin direct user-er `diamond` ba `rCoin` set korte pare.

Important effect:

- user-er game khelbar capacity admin instantly change korte pare
- wallet ledger-e type `8` history create hoy

### 8.7 User game blocking

Admin backend `gameBlock` manage kore. Jodi user gameBlocked hoy, external game entry reject hoy.

Business-wise eta compliance / abuse control feature.

---

## 9. House Pool And GameAdminCoin

### 9.1 Ki jinis

`GameAdminCoin` holo ek dhoroner house pool / admin exposure counter.

Schema simple:

- `coin`
- `totalCoin`

### 9.2 Keno important

Game result purely random rakha hoy nai. System onek jaygay house balance, bet distribution, min/max win policy dekhe winner decide kore.

Tar mane:

- house pool protect kora hocche
- controlled payout model use hocche
- fully fair random engine dhora jabe na

### 9.3 Reset behavior

Admin reset korle:

- current `coin` -> `totalCoin` e jog hoy
- current `coin` zero hoy

Eta user funding na, eta admin tracking counter reset.

---

## 10. Dedicated Game Services

Teen ta major game project ache.

### 10.1 TeenPatti

#### Purpose

3-frame card betting game.

#### Main files

- `teenpatti/backend/index.js`
- `teenpatti/backend/service.js`
- `teenpatti/backend/routes/gameHistory.route.js`
- `teenpatti/backend/controllers/gameHistory.controller.js`
- `teenpatti/frontend/src/app.js`

#### Core flow

1. round start hoy
2. 3 ta combination generate hoy
3. users frame choose kore bet dey
4. backend total bit distribution dekhe
5. `winnerDeclare`/`bitValueDecide`/`win` logic winner lane choose kore
6. result save hoy
7. winners-der `diamond` payout hoy
8. wallet history create hoy

#### Payout logic

- win multiplier roughly `2.8x`
- losing/winning difference wallet history-te save hoy
- wallet type `10`

#### Business insight

TeenPatti-te backend high/mid/low bet distribution dekhche. Mane kon frame-e koto bet porse seta result decision-e impact korte pare.

Eta house-controlled payout architecture.

### 10.2 RouletteCasino

#### Purpose

Roulette-style betting with multiple frame/bucket.

#### Main files

- `roulettecasino/backend/index.js`
- `roulettecasino/backend/service.js`
- `roulettecasino/backend/array.js`
- `roulettecasino/frontend/src/App.js`

#### Core flow

1. timer-based round
2. user socket-e bet pathay
3. backend total bets collect kore
4. admin setting-er min/max win percent pore
5. `RandomResult()` winning outcome select kore
6. result/history update hoy
7. winners payout pay

#### Important behavior

Roulette service payout probability ar win percent admin setting diye influence kore.

### 10.3 FerryWheel

#### Purpose

8-frame wheel/multiplier game.

#### Main files

- `ferrywheel/backend/index.js`
- `ferrywheel/backend/service.js`
- `ferrywheel/backend/helper.js`
- `ferrywheel/frontend/src/App.js`
- `ferrywheel/frontend/src/Wheel/WheelContent.js`

#### Core flow

1. 25 second round
2. user frame-e bet dey
3. backend multipliers and total exposure calculate kore
4. admin setting onujayi winner choose hoy
5. winners payout pay
6. history, today profit, recent results update hoy

#### Difference from others

FerryWheel-e multiplier-driven risk beshi, tai house control logic-o beshi explicit.

---

## 11. Wallet And Balance Flow

Eta full system-er most critical part.

### 11.1 Main wallet currency

Game services-gulate main currency hisebe `diamond` use hocche.

### 11.2 Bet-er somoy ki hoy

General pattern:

1. user bet dey
2. backend user balance theke immediately deduct kore
3. admin pool update hoy
4. round close hole winner determine hoy
5. winner hole payout add hoy
6. wallet history save hoy

### 11.3 TeenPatti wallet behavior

TeenPatti service-e:

- total user bit aggregate hoy
- winning frame hole payout `diamond` increment-e jay
- income/expense net difference wallet collection-e save hoy

### 11.4 Admin manual wallet effect

Admin jodi diamond baray:

- user beshi bet korte parbe
- game services same shared user balance use korbe

Admin jodi diamond kamay:

- user immediately game capacity harate pare

Tar mane admin wallet control direct game economy control.

### 11.5 External game wallet bridge

External game discovery response-e dedicated wallet/verify/history endpoints ache.

Er mane external providers-keo central balance bridge use korte bola hocche.

---

## 12. Real-Time Communication Model

Game services mostly real-time socket-based.

Typical events:

- `startGame`
- `bit`
- `time`
- `game`
- `start`
- `historyRecord`

Eta mane frontend sudhu REST call na, live round stream korche.

Android app-er embedded web game-o same real-time frontend render korte pare jodi oi external/internal service socket use kore.

---

## 13. Deployment And Domain Wiring

### 13.1 Deploy scripts role

`deploy` folder-e onek script ache game domains, SSL, nginx, URLs, restart manage korar jonno.

Relevant examples:

- `deploy/update_game_urls_fixed.js`
- `deploy/update_game_urls_to_https.js`
- `deploy/setup_game_ssl.js`

### 13.2 Domain mapping idea

Deploy scripts onujayi dedicated game domains use kora hocche, jemon:

- `teenpatti.luplive.com`
- `roulettecasino.luplive.com`
- `ferrywheel.luplive.com`

Eider URL admin backend settings-e push kora hoy.

### 13.3 Production shape

Frontend alada CRA build holeo production-e backend static serve korte pare.

Tar mane deployment model holo:

- React build generate
- backend-er `public` e copy
- backend same service theke UI serve

---

## 14. Current Technical Patterns

### 14.1 Configuration driven product

Game availability code hardcoded na. Largely setting-driven.

### 14.2 Shared database dependency

Game services alada project holeo same business DB-er upor depend kore.

### 14.3 WebView-first mobile game strategy

Native Android game build korar bodole web-based game embed kora hocche.

Benefits:

- fast rollout
- same game multiple platform-e reuse
- admin URL change korlei game switch possible

Trade-offs:

- WebView compatibility issue
- token/security risk
- UX inconsistency
- debug complexity

---

## 15. Important Risks And Gaps

### 15.1 Hardcoded external token

`DialogGame.java` ar admin backend external auth flow-te static token use hocche.

Risk:

- token leak hole unauthorized integration possible

### 15.2 Mixed content allowed

WebView-te HTTP + HTTPS mixed content allow kora hocche.

Risk:

- content tampering
- weaker transport security

### 15.3 Domain-specific hacks

Specific external hosts-er jonno special handling ache.

Risk:

- maintainability kom
- future provider add korle aro patch lagbe

### 15.4 House-controlled result logic

Game result purely RNG na, admin pool/win percent/bet distribution diye influence hocche.

Risk:

- fairness question
- audit complexity
- regulation issue jodi compliance-sensitive market hoy

### 15.5 Shared DB tight coupling

Sob game same DB/business model-e tightly coupled.

Risk:

- one service issue -> system-wide impact
- schema change risky

### 15.6 Run script mismatch

At least kichu game backend package file actual entrypoint-er sathe mismatch ache.

Risk:

- deploy/start confusion
- environment-specific breakage

---

## 16. Business Scope Summary

Ei game system business perspective theke ki cover kore:

- live room engagement
- retention increase
- diamond spending sink
- controlled payout ecosystem
- admin-driven game promotion
- external game onboarding
- player blocking/control
- in-app web gaming without native release cycle

Simple vabe:

Ei architecture-te Luplive nijer app-ke ekta gaming gateway hisebe use korche.

---

## 17. Technical Scope Summary

Ei system technical perspective theke ki:

- Android WebView integration platform
- admin-configured game catalog
- external game auth bridge
- socket-based real-time betting services
- shared wallet and history engine
- house pool based payout governance
- multi-service deployment with per-game domains

---

## 18. Key File Index

### Android app

- `LupLiveas/app/src/main/java/com/live/luplive/live/bottomsheet/BottomSheetGameList.java`
- `LupLiveas/app/src/main/java/com/live/luplive/live/bottomsheet/DialogGame.java`
- `LupLiveas/app/src/main/java/com/live/luplive/live/bottomsheet/BottomSheetGameTeenPatti.java`
- `LupLiveas/app/src/main/java/com/live/luplive/live/bottomsheet/BottomSheetGameCasino.java`
- `LupLiveas/app/src/main/java/com/live/luplive/retrofit/RetrofitService.java`
- `LupLiveas/app/src/main/java/com/live/luplive/profile/modelclass/SettingRoot.java`
- `LupLiveas/app/src/main/java/com/live/luplive/SessionManager.java`

### Admin backend

- `admin/backend/server/setting/setting.controller.js`
- `admin/backend/server/user/user.controller.js`
- `admin/backend/server/gameAdminCoin/gameAdminCoin.model.js`
- `admin/backend/server/gameAdminCoin/gameAdminCoin.controller.js`

### Admin frontend

- `admin/frontend/src/component/table/Game.js`
- `admin/frontend/src/component/dialog/GameDialog.js`
- `admin/frontend/src/component/table/GameHistory.js`

### TeenPatti

- `teenpatti/backend/index.js`
- `teenpatti/backend/service.js`
- `teenpatti/backend/routes/gameHistory.route.js`
- `teenpatti/frontend/src/app.js`

### Roulette

- `roulettecasino/backend/index.js`
- `roulettecasino/backend/service.js`
- `roulettecasino/backend/array.js`
- `roulettecasino/frontend/src/App.js`

### FerryWheel

- `ferrywheel/backend/index.js`
- `ferrywheel/backend/service.js`
- `ferrywheel/backend/helper.js`
- `ferrywheel/frontend/src/Wheel/WheelContent.js`

### Deploy / infra

- `deploy/update_game_urls_fixed.js`
- `deploy/setup_game_ssl.js`
- `deploy/update_game_urls_to_https.js`

---

## 19. Final Conclusion

`LupLiveas`-er game system-ta ekta layered integration architecture:

- Android app game launcher
- admin backend config and access controller
- dedicated game engines for gameplay
- shared wallet/history/data model
- deploy-driven domain routing

Jodi ek line-e bola hoy:

**User app game khelar place na, game ecosystem-e dhukar gate.**

Ar admin holo oi gate-er controller.

---

## 20. Recommended Next Documents

Ei deep document-er por aro 4 ta focused doc useful hobe:

1. `GAME-SEQUENCE-DIAGRAM.md`  
   user click theke payout porjonto sequence diagram style

2. `GAME-API-MATRIX.md`  
   kon API kon app/service use kore

3. `GAME-SECURITY-REVIEW.md`  
   token, WebView, auth, wallet attack surface

4. `GAME-DEPLOYMENT-RUNBOOK.md`  
   game service kibhabe build/run/deploy korte hobe
