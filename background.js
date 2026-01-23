/**
 * Listens for the extension icon click.
 * This event listener receives the 'tab' object directly thanks to
 * the "activeTab" permission in the manifest.
 */
chrome.action.onClicked.addListener(function(tab) {
  // Check if the tab's URL is a standard HTTP or HTTPS page
  if (tab.url && (tab.url.startsWith('http://') || tab.url.startsWith('https://'))) {
    
    // Construct the new URL by prepending "https://archive.ph/"
    const newUrl = "https://archive.ph/" + tab.url;


    // Create a new tab and navigate it to the new URL
    chrome.tabs.create({ url: newUrl });


  } else {
    // Optional: Log an error if the URL isn't valid for archiving
    // (e.g., chrome://extensions, local files, etc.)
    console.log("This URL cannot be archived:", tab.url);
  }
});