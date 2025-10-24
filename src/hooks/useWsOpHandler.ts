// //vendor import
// import { useCallback, useEffect } from 'react';
//
// //common import
//
// //types import
//
// //hook import
// //utils import
//
// //store import
//
// export const useWsOpsHandler = (WsRes: WsMsgResType | null) => {
//     const handleWebSocketRes = useCallback(
//         async (wsHandler: WsOpsHandler) => {
//             if (WsRes && 'payload' in WsRes && 'op' in WsRes) {
//                 const { payload, op } = WsRes;
//
//                 const Handler = wsHandler;
//
//                 // handleAutoTrigger( autoGfxSettings, op,  channelSettings);
//
//                 // updateGlobals();
//
//                 switch (op) {
//                     case Operations.TOSS:
//                         Handler.tossHandler(str, payload as TossResPayloadType);
//                         break;
//                     case Operations.START_PLAY:
//                         Handler.startPlayHandler(str, payload as StartPlayResPayload);
//                         break;
//                 }
//             }
//         },
//         //eslint-disable-next-line
//         [WsRes, handler],
//     );
//
//     const initialiseHandler = useCallback(
//         async (wsRes: WsMsgResType) => {
//             const data = await fetchMatchData(matchId);
//             const WsHandler = new WsOpsHandler(data, store);
//             WsHandler.initialMsgHandler(wsRes as InitialResType);
//             setHandler(WsHandler);
//         },
//         [matchId, setHandler, store],
//     );
//
//     useEffect(() => {
//         if (!WsRes || cs !== 'connected') return;
//
//         if ('payload' in WsRes && 'op' in WsRes && handler) {
//             void handleWebSocketRes(handler, store);
//         } else if (!('toss_won_by' in WsRes)) {
//             handleWebSocketError(WsRes, message);
//         } else {
//             void initialiseHandler(WsRes);
//         }
//         //eslint-disable-next-line
//     }, [WsRes]);
// };
