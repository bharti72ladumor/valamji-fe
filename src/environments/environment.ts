// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
    production: false,
    API_URL: 'http://192.168.1.221:8083',
    //  API_URL: 'http://192.168.1.72:8083',
    // API_URL: 'http://192.168.1.120:8083',
    WEBSOCKET_CONNECTION_URL: 'ws://192.168.1.131:8084/api/ws',
    VERSION: '© Valamji | V 2.0.1.1',
    IMG_PATH: 'http://',
    IMG_FOLDER: '/api/view/file/',
    FILE_PATH: 'http://192.168.1.220/valamji/sampleFiles/',
    ITEM_SAMPLE_FILE: 'item_sample_file.xlsx',
    TRANSPORT_SAMPLE_FILE: 'transport_sample_file.xlsx',
    HSN_SAMPLE_FILE: 'hsn_sample_file.xlsx',
    INQUIRY_ITEM_SAMPLE_FILE: 'inquiry_item_sample_file.csv'
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.