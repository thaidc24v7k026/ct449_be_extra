module.exports = async (client) => {
  const db = client.db();

  await db.collection('users').createIndex({ email: 1 }, { unique: true });

  await db
    .collection('contacts')
    .createIndex(
      { userId: 1, email: 1 },
      { unique: true, partialFilterExpression: { email: { $type: 'string', $gt: '' } } },
    );

  await db.collection('contacts').createIndex(
    { userId: 1, phone: 1 },
    {
      unique: true,
      partialFilterExpression: {
        phone: { $type: 'string', $gt: '' },
      },
    },
  );
};
