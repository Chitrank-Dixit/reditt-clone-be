import { Client } from '@elastic/elasticsearch';

const esClient = new Client({
    node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
});

export const checkConnection = async () => {
    try {
        const health = await esClient.cluster.health({});
        console.log('Elasticsearch health:', health);
    } catch (err) {
        console.error('Elasticsearch connection failed:', err);
    }
};

export default esClient;
