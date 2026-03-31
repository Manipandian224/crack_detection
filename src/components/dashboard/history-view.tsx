'use client';

import { useAppStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, Search, Filter, Download, Eye, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn, safeString, formatPercentage } from '@/lib/utils';
import { useState } from 'react';

export function HistoryView() {
  const { detections } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterResult, setFilterResult] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter detections safely
  const filteredDetections = detections.filter(d => {
    const searchSafe = safeString(searchTerm).toLowerCase();
    const idSafe = safeString(d?.id).toLowerCase();
    const resultSafe = safeString(d?.result).toLowerCase();
    
    const matchesSearch = idSafe.includes(searchSafe) || resultSafe.includes(searchSafe);
    
    const matchesFilter = filterResult === 'all' || 
      (filterResult === 'crack' && safeString(d?.result) === 'Crack Detected') ||
      (filterResult === 'no-crack' && safeString(d?.result) === 'No Crack');
      
    return matchesSearch && matchesFilter;
  });

  // Pagination
  const totalPages = Math.ceil(filteredDetections.length / itemsPerPage);
  const paginatedDetections = filteredDetections.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Detection History</h2>
          <p className="text-muted-foreground">View and manage all past detections</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      <Card className="bg-card border-white/10">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search detections..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterResult} onValueChange={setFilterResult}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Results</SelectItem>
                <SelectItem value="crack">Crack Detected</SelectItem>
                <SelectItem value="no-crack">No Crack</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Image</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Crack Type</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedDetections.length > 0 ? (
                  paginatedDetections.map((d, index) => (
                    <TableRow key={`${d?.id || 'unknown'}-${index}`} className="hover:bg-accent/50">
                      <TableCell className="text-sm">
                        {d?.createdAt ? new Date(d.createdAt).toLocaleString() : 'Unknown Date'}
                      </TableCell>
                      <TableCell>
                        <div className="w-16 h-12 rounded bg-muted overflow-hidden">
                          <img
                            src={safeString(d?.imageUrl)}
                            alt="Detection"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={safeString(d?.result) === 'Crack Detected' ? 'destructive' : 'default'}
                          className={cn(
                            safeString(d?.result) === 'Crack Detected' 
                              ? 'bg-red-500/20 text-red-400' 
                              : 'bg-green-500/20 text-green-400'
                          )}
                        >
                          {safeString(d?.result, 'Unknown')}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono">
                        {formatPercentage(d?.confidence)}
                      </TableCell>
                      <TableCell>
                        {d?.severity ? (
                          <Badge
                            variant="outline"
                            className={cn(
                              d.severity === 'critical' && 'border-red-500 text-red-400',
                              d.severity === 'high' && 'border-orange-500 text-orange-400',
                              d.severity === 'medium' && 'border-yellow-500 text-yellow-400',
                              d.severity === 'low' && 'border-green-500 text-green-400'
                            )}
                          >
                            {d.severity}
                          </Badge>
                        ) : '-'}
                      </TableCell>
                      <TableCell>{d?.crackType || '-'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No detections found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </ScrollArea>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
            <p className="text-sm text-muted-foreground">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredDetections.length)} of {filteredDetections.length} results
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages || 1}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
