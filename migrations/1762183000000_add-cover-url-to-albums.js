/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable camelcase */

exports.up = (pgm) => {
  pgm.addColumns('albums', {
    cover_url: {
      type: 'VARCHAR(255)',
      nullable: true,
    },
  });
};

exports.down = (pgm) => {
  pgm.dropColumns('albums', 'cover_url');
};
