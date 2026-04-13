package com.atm.dto.response;

import lombok.*;

import java.util.List;

/**
 * Paginated response wrapper for list endpoints.
 * Supports paging as required by project specifications.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PagedResponse<T> {

    private List<T> content;
    private int pageNumber;
    private int pageSize;
    private long totalElements;
    private int totalPages;
    private boolean last;
    private boolean first;
}
