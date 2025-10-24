import miscStore from '@store/miscStore';

const Notification = {
    error: (msg: string) => {
        const errMsg = typeof msg !== 'string' ? 'Something went wrong' : msg;
        const { setNotification } = miscStore.getState();
        setNotification({ message: errMsg, type: 'e' });
    },
    success: (msg: string) => {
        const { setNotification } = miscStore.getState();
        setNotification({ message: msg, type: 's' });
    },
    warning: (msg: string) => {
        const { setNotification } = miscStore.getState();
        setNotification({ message: msg, type: 'w' });
    },
    info: (msg: string) => {
        const { setNotification } = miscStore.getState();
        setNotification({ message: msg, type: 'i' });
    },
};

export default Notification;
