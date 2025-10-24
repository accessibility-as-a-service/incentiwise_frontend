// hooks/useWebSocket.ts
import { useEffect, useRef } from 'react';
import { WebSocketDataType } from '@common/types/apiDataTypes';
import miscStore from '@store/miscStore';

export const useWebSocket = (url: string) => {
    const socketRef = useRef<WebSocket | null>(null);
    const wsMessage = miscStore((state) => state.wsMessage);
    // const [socket, setSocket] = useState<WebSocketData | null>(null);

    useEffect(() => {
        const socket = new WebSocket(url);
        socketRef.current = socket;

        socket.onopen = () => {
            console.log('WebSocket connected');
        };

        socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            // onMessage(data);
            // useWsOpsHandler(socket);
            WebSocketHandler(data);

            // setSocket(data);
        };

        socket.onerror = (error) => {
            console.log('WebSocket error:', error);
        };

        socket.onclose = () => {
            console.log('WebSocket closed');
        };

        return () => {
            socket.close();
        };
    }, [url]);

    const sendMessage = (message: unknown) => {
        if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
            socketRef.current.send(JSON.stringify(message));
        }
    };

    useEffect(() => {
        if (wsMessage) sendMessage(wsMessage);
    }, [wsMessage]);

    return { sendMessage };
};

const WebSocketHandler = (data: WebSocketDataType) => {
    const setUserNotification = miscStore.getState().setUserNotification;
    const setLeaderBoard = miscStore.getState().setLeaderBoard;
    const setNotificationCount = miscStore.getState().setNotificationCount;

    // if ('unread_count' in data) {
    //     setNotificationCount(data as NotificationCount);
    //     return;
    // }

    if ('op' in data) {
        switch (data?.op) {
            case 1:
                if ('unread_count' in data)
                    setNotificationCount({ unread_count: data?.unread_count ?? 0 });
                break;
            case 4:
                if ('payload' in data) {
                    setUserNotification(data?.payload?.notification);
                    setLeaderBoard(data?.payload?.leaderboard);
                }
                break;
        }
    }
};
