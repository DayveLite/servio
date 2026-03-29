export const getStatus = async () => {
  return {
    module: 'content',
    status: 'scaffolded',
    message: 'Content module scaffold is ready for CMS and resource endpoints.',
  };
};

export default {
  getStatus,
};
