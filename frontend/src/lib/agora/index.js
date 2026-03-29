export const getAgoraConfig = () => ({
  appId: process.env.NEXT_PUBLIC_AGORA_APP_ID || '',
  channelPrefix: 'servio-session',
});

export const isAgoraConfigured = () => Boolean(getAgoraConfig().appId);

export default {
  getAgoraConfig,
  isAgoraConfigured,
};
