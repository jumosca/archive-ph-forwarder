/**
 * Content script for archive.ph pages
 * Automatically redirects to the most recent archived version when on a search results page
 */

(function() {
  // Don't run if we're already on an archived page (short hash URLs like archive.ph/AbCdE)
  // Only run on search result pages (archive.ph/url or archive.ph/search results)
  const path = window.location.pathname;

  // If path is just a short hash (5-6 chars), we're on an actual archive - don't redirect
  if (/^\/[a-zA-Z0-9]{5,6}$/.test(path)) {
    return;
  }

  // Look for the archive result links on the page
  // archive.ph shows results in a div with class "TEXT-BLOCK" or similar structures
  // Each result has a link to the archived version and a timestamp

  function findAndRedirectToMostRecent() {
    // archive.ph shows archived snapshots with links and dates
    // The archived page links look like: archive.ph/XXXXX
    // Dates are shown in various formats, often in "d MMM yyyy HH:mm" format

    // Find all links that point to archived versions (short hash format)
    const archiveLinks = [];
    const allLinks = document.querySelectorAll('a[href*="archive."]');

    allLinks.forEach(link => {
      const href = link.href;
      // Match links like https://archive.ph/XXXXX or https://archive.is/XXXXX
      const match = href.match(/https?:\/\/archive\.(ph|is|today)\/([a-zA-Z0-9]{5,6})$/);
      if (match) {
        // Try to find the timestamp near this link
        // The timestamp is often in a nearby element or in the link's parent
        const container = link.closest('div') || link.parentElement;
        if (container) {
          const text = container.textContent;
          // Look for date patterns like "23 Jan 2024 15:30" or similar
          const dateMatch = text.match(/(\d{1,2}\s+\w{3}\s+\d{4}\s+\d{2}:\d{2})/);
          if (dateMatch) {
            const dateStr = dateMatch[1];
            const parsedDate = parseArchiveDate(dateStr);
            if (parsedDate) {
              archiveLinks.push({
                url: href,
                date: parsedDate,
                dateStr: dateStr
              });
            }
          } else {
            // If no date found, still add the link with a fallback date
            archiveLinks.push({
              url: href,
              date: new Date(0), // Very old date as fallback
              dateStr: 'unknown'
            });
          }
        }
      }
    });

    // Also check for the specific archive.ph results page structure
    // Results are often in rows with dates
    const rows = document.querySelectorAll('#row, .THUMBS-BLOCK, [class*="TEXT-BLOCK"]');
    rows.forEach(row => {
      const link = row.querySelector('a[href]');
      if (link) {
        const href = link.href;
        const match = href.match(/https?:\/\/archive\.(ph|is|today)\/([a-zA-Z0-9]{5,6})$/);
        if (match) {
          const text = row.textContent;
          const dateMatch = text.match(/(\d{1,2}\s+\w{3}\s+\d{4}\s+\d{2}:\d{2})/);
          if (dateMatch) {
            const dateStr = dateMatch[1];
            const parsedDate = parseArchiveDate(dateStr);
            // Avoid duplicates
            if (parsedDate && !archiveLinks.some(l => l.url === href)) {
              archiveLinks.push({
                url: href,
                date: parsedDate,
                dateStr: dateStr
              });
            }
          }
        }
      }
    });

    // Remove duplicates by URL
    const uniqueLinks = [];
    const seenUrls = new Set();
    for (const link of archiveLinks) {
      if (!seenUrls.has(link.url)) {
        seenUrls.add(link.url);
        uniqueLinks.push(link);
      }
    }

    if (uniqueLinks.length > 0) {
      // Sort by date descending (most recent first)
      uniqueLinks.sort((a, b) => b.date - a.date);

      // Redirect to the most recent one
      const mostRecent = uniqueLinks[0];
      console.log('Archive Forwarder: Found ' + uniqueLinks.length + ' archived versions');
      console.log('Archive Forwarder: Redirecting to most recent from ' + mostRecent.dateStr);
      window.location.href = mostRecent.url;
    } else {
      console.log('Archive Forwarder: No archived versions found on this page');
    }
  }

  /**
   * Parse date string from archive.ph format
   * Format is typically: "23 Jan 2024 15:30"
   */
  function parseArchiveDate(dateStr) {
    const months = {
      'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
      'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
    };

    const match = dateStr.match(/(\d{1,2})\s+(\w{3})\s+(\d{4})\s+(\d{2}):(\d{2})/);
    if (match) {
      const day = parseInt(match[1], 10);
      const month = months[match[2]];
      const year = parseInt(match[3], 10);
      const hour = parseInt(match[4], 10);
      const minute = parseInt(match[5], 10);

      if (month !== undefined) {
        return new Date(year, month, day, hour, minute);
      }
    }
    return null;
  }

  // Wait a moment for the page to fully load, then try to redirect
  // Use a small delay to ensure dynamic content is loaded
  setTimeout(findAndRedirectToMostRecent, 500);
})();
